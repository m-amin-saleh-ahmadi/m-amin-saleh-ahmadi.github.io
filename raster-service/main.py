import json, io, os
from typing import Any
import numpy as np
import rasterio
from rasterio.io import MemoryFile
from rasterio.mask import mask
from rasterio.warp import calculate_default_transform, reproject, Resampling
from shapely.geometry import shape, mapping
from shapely.ops import transform as geom_transform
from pyproj import Transformer, CRS
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

app=FastAPI(title="M.A.S.A. Raster & Geospatial Processing API",version="1.0.0",description="In-memory GeoTIFF clipping, zonal statistics, sampling, reprojection and vector validation.")
cors_origins = [x.strip() for x in os.getenv("CORS_ORIGINS", "").split(",") if x.strip()]
cors_origin_regex = os.getenv(
    "CORS_ORIGIN_REGEX",
    r"https://([a-z0-9-]+\\.)*(github\\.io|vercel\\.app|pages\\.dev)",
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_origin_regex=cors_origin_regex,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization", "X-API-Key"],
)
MAX_UPLOAD=100*1024*1024
MAX_PIXELS=80_000_000

def read_geojson(raw: str):
    try: obj=json.loads(raw)
    except Exception as e: raise HTTPException(400,"AOI/GeoJSON is not valid JSON.") from e
    if obj.get("type")=="FeatureCollection": feats=obj.get("features",[])
    elif obj.get("type")=="Feature": feats=[obj]
    else: feats=[{"type":"Feature","properties":{},"geometry":obj}]
    geoms=[]
    for f in feats:
        g=f.get("geometry")
        if not g: continue
        try:
            geom=shape(g)
            if geom.is_empty or not geom.is_valid: continue
            geoms.append((geom,f.get("properties",{})))
        except Exception: continue
    if not geoms: raise HTTPException(400,"No valid geometry found.")
    return geoms

def project_geom(geom,src_crs,dst_crs):
    if CRS.from_user_input(src_crs)==CRS.from_user_input(dst_crs): return geom
    transformer=Transformer.from_crs(src_crs,dst_crs,always_xy=True)
    return geom_transform(transformer.transform,geom)

async def read_upload(file: UploadFile):
    data=await file.read()
    if not data: raise HTTPException(400,"Empty upload.")
    if len(data)>MAX_UPLOAD: raise HTTPException(413,"Upload exceeds 100 MB in-memory limit.")
    try: mem=MemoryFile(data); ds=mem.open()
    except Exception as e: raise HTTPException(400,"Unable to open raster. Supply a valid GeoTIFF.") from e
    if ds.width*ds.height>MAX_PIXELS:
        ds.close();mem.close();raise HTTPException(413,"Raster exceeds 80 million pixels.")
    if not ds.crs:
        ds.close();mem.close();raise HTTPException(400,"Raster has no CRS. Define its CRS before analysis.")
    return mem,ds

@app.get("/")
def root():
    return {"service":"M.A.S.A. Geospatial & Risk API","status":"ok","docs":"/docs","health":"/health"}

@app.get("/health")
def health():
    return {"service":"M.A.S.A. Geospatial & Risk API","status":"ok","version":"1.2.0","capabilities":["optional-postgis-study-registry","geotiff-metadata","raster-clip","zonal-statistics","point-sampling","raster-reprojection","vector-reprojection","geometry-validation","risk-exposure","vulnerability-loss","average-annual-loss","cost-benefit-analysis","multi-hazard-joint-events","administrative-aggregation","uncertainty-propagation","inasafe-compatible-scenario-impact","climada-hdf5-adapter","sahana-eden-connector-status"],"limits":{"uploadBytes":MAX_UPLOAD,"pixels":MAX_PIXELS,"geojsonFeatures":5000,"renderPlan":"free; cold starts and ephemeral storage"},"storage":"raster/vector uploads are ephemeral in-memory; study registry persists only when DATABASE_URL and PostGIS are configured","scientificLimitations":["InaSAFE endpoint is scenario-compatible, not the official QGIS plugin runtime","CLIMADA is optional and not installed in the lightweight service","Sahana EDEN requires a separately operated instance and private credentials","multi-hazard dependence requires explicit joint-event sets"]}

@app.post("/raster/metadata")
async def raster_metadata(file: UploadFile=File(...)):
    mem,ds=await read_upload(file)
    try:
        return {"filename":file.filename,"driver":ds.driver,"crs":ds.crs.to_string(),"width":ds.width,"height":ds.height,"bands":ds.count,"dtype":list(ds.dtypes),"nodata":ds.nodata,"bounds":list(ds.bounds),"resolution":list(ds.res),"transform":list(ds.transform),"pixel_count":ds.width*ds.height,"tags":ds.tags()}
    finally: ds.close();mem.close()

@app.post("/raster/clip")
async def raster_clip(file: UploadFile=File(...),aoi: str=Form(...),all_touched: bool=Form(False)):
    mem,ds=await read_upload(file)
    try:
        geoms=read_geojson(aoi);shapes=[mapping(project_geom(g,"EPSG:4326",ds.crs)) for g,_ in geoms]
        arr,transform=mask(ds,shapes,crop=True,all_touched=all_touched,filled=True,nodata=ds.nodata if ds.nodata is not None else -9999)
        profile=ds.profile.copy();profile.update(height=arr.shape[1],width=arr.shape[2],transform=transform,nodata=ds.nodata if ds.nodata is not None else -9999,compress="deflate")
        out=MemoryFile()
        with out.open(**profile) as dst: dst.write(arr);dst.update_tags(process="M.A.S.A. AOI clip",source_crs=ds.crs.to_string())
        payload=out.read();out.close()
        name=(file.filename or "raster").rsplit(".",1)[0]+"_clip.tif"
        return StreamingResponse(io.BytesIO(payload),media_type="image/tiff",headers={"Content-Disposition":f'attachment; filename="{name}"',"X-Source-CRS":ds.crs.to_string(),"X-Clip-Width":str(arr.shape[2]),"X-Clip-Height":str(arr.shape[1])})
    except ValueError as e: raise HTTPException(422,"AOI does not overlap the raster or is invalid.") from e
    finally: ds.close();mem.close()

@app.post("/raster/zonal")
async def raster_zonal(file: UploadFile=File(...),zones: str=Form(...),band: int=Form(1),all_touched: bool=Form(False)):
    mem,ds=await read_upload(file)
    try:
        if band<1 or band>ds.count: raise HTTPException(400,"Band index outside raster band range.")
        geoms=read_geojson(zones);features=[]
        for i,(geom,props) in enumerate(geoms):
            g=project_geom(geom,"EPSG:4326",ds.crs)
            try:
                arr,transform=mask(ds,[mapping(g)],crop=True,all_touched=all_touched,filled=False,indexes=band)
                data=np.asarray(arr.compressed(),dtype="float64");data=data[np.isfinite(data)]
                if ds.nodata is not None: data=data[data!=ds.nodata]
                if data.size: vals={"pixel_count":int(data.size),"sum":float(data.sum()),"mean":float(data.mean()),"min":float(data.min()),"max":float(data.max()),"std":float(data.std()),"median":float(np.median(data))}
                else: vals={"pixel_count":0,"sum":None,"mean":None,"min":None,"max":None,"std":None,"median":None}
            except ValueError: vals={"pixel_count":0,"sum":None,"mean":None,"min":None,"max":None,"std":None,"median":None,"note":"No raster overlap"}
            features.append({"type":"Feature","geometry":mapping(geom),"properties":{**props,"zone_id":props.get("id",i),**vals}})
        return {"type":"FeatureCollection","features":features,"raster":{"crs":ds.crs.to_string(),"band":band,"nodata":ds.nodata,"units":ds.tags(band).get("units")},"method":"Masked pixel statistics; pixel-count weighted, nodata excluded. No population weighting or impact-function inference."}
    finally: ds.close();mem.close()

@app.post("/raster/sample")
async def raster_sample(file: UploadFile=File(...),points: str=Form(...),band: int=Form(1)):
    mem,ds=await read_upload(file)
    try:
        if band<1 or band>ds.count: raise HTTPException(400,"Band index outside raster band range.")
        pts=read_geojson(points);coords=[];records=[]
        for geom,props in pts:
            if geom.geom_type!="Point": continue
            g=project_geom(geom,"EPSG:4326",ds.crs);coords.append((g.x,g.y));records.append((geom,props))
        samples=list(ds.sample(coords,indexes=band,masked=True));features=[]
        for (geom,props),v in zip(records,samples):
            value=None if np.ma.is_masked(v[0]) or not np.isfinite(v[0]) else float(v[0])
            features.append({"type":"Feature","geometry":mapping(geom),"properties":{**props,"sample_value":value,"band":band}})
        return {"type":"FeatureCollection","features":features,"raster_crs":ds.crs.to_string(),"nodata":ds.nodata}
    finally: ds.close();mem.close()

@app.post("/raster/reproject")
async def raster_reproject(file: UploadFile=File(...),dst_crs: str=Form(...),resampling: str=Form("bilinear")):
    mem,ds=await read_upload(file)
    try:
        dst=CRS.from_user_input(dst_crs)
        method={"nearest":Resampling.nearest,"bilinear":Resampling.bilinear,"cubic":Resampling.cubic,"average":Resampling.average}.get(resampling)
        if method is None: raise HTTPException(400,"Unsupported resampling method.")
        transform,width,height=calculate_default_transform(ds.crs,dst,ds.width,ds.height,*ds.bounds)
        if width*height>MAX_PIXELS: raise HTTPException(413,"Reprojected raster exceeds 80 million pixels.")
        profile=ds.profile.copy();profile.update(crs=dst,transform=transform,width=width,height=height,compress="deflate")
        out=MemoryFile()
        with out.open(**profile) as target:
            for i in range(1,ds.count+1):
                reproject(source=rasterio.band(ds,i),destination=rasterio.band(target,i),src_transform=ds.transform,src_crs=ds.crs,dst_transform=transform,dst_crs=dst,resampling=method,src_nodata=ds.nodata,dst_nodata=ds.nodata)
        payload=out.read();out.close()
        return StreamingResponse(io.BytesIO(payload),media_type="image/tiff",headers={"Content-Disposition":'attachment; filename="masa_reprojected.tif"',"X-Target-CRS":dst.to_string()})
    finally: ds.close();mem.close()

class VectorBody(BaseModel):
    geojson: dict[str,Any]
    target_crs: str="EPSG:4326"

@app.post("/vector/reproject")
def vector_reproject(body: VectorBody):
    feats=body.geojson.get("features",[]) if body.geojson.get("type")=="FeatureCollection" else [body.geojson]
    try:
        transformer=Transformer.from_crs("EPSG:4326",body.target_crs,always_xy=True);out=[]
        for f in feats:
            geom=shape(f["geometry"]);new=geom_transform(transformer.transform,geom)
            out.append({"type":"Feature","geometry":mapping(new),"properties":f.get("properties",{})})
        return {"type":"FeatureCollection","features":out,"target_crs":body.target_crs,"note":"GeoJSON coordinates are returned in target CRS; standard GeoJSON consumers may assume EPSG:4326. Keep CRS metadata with the output."}
    except Exception as e: raise HTTPException(422,str(e))

@app.post("/vector/validate")
def vector_validate(body: dict):
    feats=body.get("features",[]) if body.get("type")=="FeatureCollection" else [body];report=[]
    for i,f in enumerate(feats):
        try:
            g=shape(f["geometry"]);report.append({"index":i,"geometry_type":g.geom_type,"valid":bool(g.is_valid),"empty":bool(g.is_empty),"reason":None if g.is_valid else "invalid topology","area_native_units":float(g.area) if g.geom_type in ("Polygon","MultiPolygon") else None,"length_native_units":float(g.length)})
        except Exception as e: report.append({"index":i,"valid":False,"reason":str(e)})
    return {"feature_count":len(feats),"valid_count":sum(1 for x in report if x.get("valid")),"invalid_count":sum(1 for x in report if not x.get("valid")),"features":report}


# ---------------- M.A.S.A. RiskChanges-compatible analytical workflow ----------------
from shapely.ops import unary_union
from scipy.integrate import trapezoid

def _features(obj, label):
    if not isinstance(obj,dict): raise HTTPException(400,label+" must be a GeoJSON object.")
    if obj.get("type")=="FeatureCollection": fs=obj.get("features",[])
    elif obj.get("type")=="Feature": fs=[obj]
    else: fs=[{"type":"Feature","geometry":obj,"properties":{}}]
    if not fs or len(fs)>10000: raise HTTPException(400,label+" must contain 1–10,000 features.")
    out=[]
    for i,f in enumerate(fs):
        try:
            g=shape(f["geometry"])
            if g.is_empty or not g.is_valid: raise ValueError("empty/invalid geometry")
            out.append((g,dict(f.get("properties") or {}),i))
        except Exception as e: raise HTTPException(422,label+" feature "+str(i)+": "+str(e))
    return out

def _curve_value(curve, intensity):
    pts=sorted((float(x[0]),float(x[1])) for x in curve)
    if not pts or any(not np.isfinite(x) or not np.isfinite(y) or y<0 or y>1 for x,y in pts):
        raise HTTPException(400,"Vulnerability curve requires finite [intensity, damage_ratio 0..1] pairs.")
    if intensity<=pts[0][0]: return pts[0][1]
    if intensity>=pts[-1][0]: return pts[-1][1]
    for (x0,y0),(x1,y1) in zip(pts,pts[1:]):
        if x0<=intensity<=x1:
            if x1==x0:return y1
            return y0+(y1-y0)*(intensity-x0)/(x1-x0)
    return 0.0

class ExposureRequest(BaseModel):
    hazard: dict
    elements_at_risk: dict
    intensity_field: str="intensity"
    hazard_id_field: str="hazard_id"
    admin: dict|None=None
    admin_id_field: str="admin_id"

@app.post("/risk/exposure")
def risk_exposure(body: ExposureRequest):
    hazards=_features(body.hazard,"Hazard"); assets=_features(body.elements_at_risk,"Elements-at-Risk")
    hazard_union=unary_union([g for g,_,_ in hazards]); rows=[]; out=[]
    for geom,props,idx in assets:
        matches=[]
        for hg,hp,hi in hazards:
            if not geom.intersects(hg): continue
            inter=geom.intersection(hg)
            if inter.is_empty: continue
            if geom.geom_type=="Point": frac=1.0 if hg.covers(geom) else 0.0
            elif geom.geom_type in ("LineString","MultiLineString"):
                geod=CRS.from_epsg(4326).get_geod()
                total_len=abs(geod.geometry_length(geom)); exposed_len=abs(geod.geometry_length(inter))
                frac=min(1.0,exposed_len/total_len) if total_len else 0.0
            elif geom.geom_type in ("Polygon","MultiPolygon"):
                equal_area=Transformer.from_crs("EPSG:4326","EPSG:6933",always_xy=True)
                ag=geom_transform(equal_area.transform,geom); ai=geom_transform(equal_area.transform,inter)
                frac=min(1.0,ai.area/ag.area) if ag.area else 0.0
            else: frac=1.0
            if frac>0:
                matches.append({"hazard_feature":hi,"fraction":frac,"intensity":hp.get(body.intensity_field),"hazard_id":hp.get(body.hazard_id_field)})
        intensities=[]
        for m in matches:
            try:
                if m["intensity"] is not None: intensities.append(float(m["intensity"]))
            except (TypeError,ValueError): pass
        max_int=max(intensities or [0])
        fraction=max([m["fraction"] for m in matches] or [0])
        row={**props,"asset_index":idx,"exposed_fraction":fraction,"exposed":fraction>0,"max_intensity":max_int,"hazard_intersections":len(matches),"hazard_matches":matches}
        rows.append(row);out.append({"type":"Feature","geometry":mapping(geom),"properties":row})
    summary={"asset_count":len(assets),"exposed_assets":sum(x["exposed"] for x in rows),"unexposed_assets":sum(not x["exposed"] for x in rows),"exposed_fraction_mean":float(np.mean([x["exposed_fraction"] for x in rows])),"method":"Feature-level geometric overlay; polygon fractions use global equal-area EPSG:6933 and line fractions use geodesic length on WGS84. Point-in-polygon uses exact geometry predicates. Raster hazards must use /raster/zonal or /raster/sample."}
    if body.admin:
        admins=_features(body.admin,"Administrative boundaries"); agg=[]
        for ag,ap,ai in admins:
            contained=[x for x in out if shape(x["geometry"]).intersects(ag)]
            agg.append({"admin_index":ai,"admin_properties":ap,"asset_count":len(contained),"exposed_assets":sum(x["properties"]["exposed"] for x in contained)})
        summary["administrative_aggregation"]=agg
    return {"type":"FeatureCollection","features":out,"summary":summary,"stage":"Exposure"}

class LossRequest(BaseModel):
    exposure: dict
    intensity_field: str="max_intensity"
    value_field: str="asset_value"
    vulnerability_curve: list[list[float]]
    exposed_fraction_field: str="exposed_fraction"

@app.post("/risk/loss")
def risk_loss(body: LossRequest):
    fs=_features(body.exposure,"Exposure");out=[];total=0.0
    for g,p,i in fs:
        intensity=float(p.get(body.intensity_field,0) or 0);value=float(p.get(body.value_field,0) or 0)
        frac=max(0.0,min(1.0,float(p.get(body.exposed_fraction_field,1) or 0)))
        dr=_curve_value(body.vulnerability_curve,intensity);loss=value*dr*frac;total+=loss
        out.append({"type":"Feature","geometry":mapping(g),"properties":{**p,"damage_ratio":dr,"loss":loss,"loss_method":"asset_value × interpolated damage ratio × exposed fraction"}})
    return {"type":"FeatureCollection","features":out,"summary":{"asset_count":len(out),"total_loss":total,"mean_loss":total/len(out) if out else 0,"currency":"same as input asset_value","stage":"Loss"}}

class RiskRequest(BaseModel):
    loss_scenarios: list[float]
    return_periods: list[float]
    dependence: str="separate_hazards_additive"
    hazard_labels: list[str]=[]

@app.post("/risk/aal")
def risk_aal(body: RiskRequest):
    if len(body.loss_scenarios)<2 or len(body.loss_scenarios)!=len(body.return_periods): raise HTTPException(400,"Provide at least two loss values with matching return periods.")
    rp=np.asarray(body.return_periods,dtype=float);loss=np.asarray(body.loss_scenarios,dtype=float)
    if np.any(rp<=1) or np.any(loss<0) or not np.all(np.isfinite(rp)) or not np.all(np.isfinite(loss)): raise HTTPException(400,"Return periods must be >1 year and losses finite/non-negative.")
    order=np.argsort(rp);rp=rp[order];loss=loss[order]
    if len(np.unique(rp))!=len(rp): raise HTTPException(400,"Return periods must be unique.")
    p=1.0/rp
    # Integrate on ascending AEP with explicit boundary assumptions at p=0 and p=1.
    p_curve=np.concatenate(([0.0],p[::-1],[1.0]))
    l_curve=np.concatenate(([loss[-1]],loss[::-1],[0.0]))
    aal=float(trapezoid(l_curve,p_curve))
    return {"stage":"Risk","metric":"AAL","aal":aal,"currency":"same as supplied loss","return_periods":rp.tolist(),"annual_exceedance_probabilities":p.tolist(),"losses":loss.tolist(),"integration_probability_axis":p_curve.tolist(),"integration_loss_axis":l_curve.tolist(),"method":"Trapezoidal integration of L(P) across annual exceedance probability with explicit endpoint assumptions.","tail_assumption":"L(P=0) equals the loss at the largest supplied return period (constant tail to zero probability).","frequent_event_assumption":"L(P=1) is assumed zero. Replace this with a measured/modelled frequent-event loss if non-zero frequent losses are material.","dependence":body.dependence,"multi_hazard_note":"Do not interpret an additive sum of hazard-specific AALs as a joint-event/cascading-risk model. Dependent and cascading hazards require explicit joint event sets or conditional probability models."}

class CBARequest(BaseModel):
    baseline_aal: float
    alternative_aal: float
    capex: float
    annual_opex: float=0
    discount_rate: float=0.05
    years: int=30

@app.post("/risk/cba")
def risk_cba(body:CBARequest):
    if min(body.baseline_aal,body.alternative_aal,body.capex,body.annual_opex)<0 or body.years<1 or body.years>100 or body.discount_rate<=-1: raise HTTPException(400,"Invalid CBA values.")
    avoided=max(0,body.baseline_aal-body.alternative_aal);r=body.discount_rate
    pv_b=sum(avoided/(1+r)**t for t in range(1,body.years+1))
    pv_o=sum(body.annual_opex/(1+r)**t for t in range(1,body.years+1))
    pv_cost=body.capex+pv_o;npv=pv_b-pv_cost
    return {"stage":"CBA","avoided_annual_loss":avoided,"pv_avoided_losses":pv_b,"pv_costs":pv_cost,"npv":npv,"bcr":pv_b/pv_cost if pv_cost else None,"discount_rate":r,"years":body.years,"note":"Deterministic constant annual avoided loss; excludes residual value, inflation, risk aversion, uncertainty, and non-market co-benefits unless added separately."}

class InaSAFERequest(BaseModel):
    hazard: dict
    exposure: dict
    intensity_field: str="depth_m"
    asset_type_field: str="asset_type"
    curves: dict[str,list[list[float]]]
    threshold: float=0.0

@app.post("/inasafe/scenario")
def inasafe_scenario(body:InaSAFERequest):
    hazards=_features(body.hazard,"Hazard");assets=_features(body.exposure,"Exposure");out=[];totals={}
    for geom,props,idx in assets:
        relevant=[(hg,hp) for hg,hp,_ in hazards if geom.intersects(hg)]
        intensity=max([float(hp.get(body.intensity_field,0) or 0) for _,hp in relevant] or [0])
        atype=str(props.get(body.asset_type_field,"default"));curve=body.curves.get(atype) or body.curves.get("default")
        if not curve: raise HTTPException(400,"Missing impact function for asset type: "+atype)
        ratio=_curve_value(curve,intensity);affected=intensity>=body.threshold and ratio>0
        key="affected_"+atype;totals[key]=totals.get(key,0)+int(affected)
        out.append({"type":"Feature","geometry":mapping(geom),"properties":{**props,"scenario_intensity":intensity,"damage_ratio":ratio,"affected":affected,"impact_function":atype}})
    return {"type":"FeatureCollection","features":out,"summary":{"exposure_features":len(out),"affected_features":sum(1 for f in out if f["properties"]["affected"]),"by_asset_type":totals},"compatibility":"InaSAFE-style scenario impact calculation. This is not the official InaSAFE QGIS plugin runtime; use official InaSAFE/QGIS for its complete impact-function library, keywords, reporting and validation.","stage":"Impact"}

@app.get("/climada/status")
def climada_status():
    try:
        import climada
        return {"available":True,"version":getattr(climada,"__version__","installed"),"workflow":"Upload CLIMADA HDF5 Hazard, Exposures and ImpactFuncSet to /climada/impact."}
    except Exception:
        return {"available":False,"workflow":"Run the version-pinned CLIMADA notebook in free Google Colab or a Conda environment. CLIMADA is not installed in the lightweight Render raster service.","documentation":"https://climada-python.readthedocs.io/en/stable/"}

@app.post("/climada/impact")
async def climada_impact(hazard:UploadFile=File(...),exposure:UploadFile=File(...),impact_functions:UploadFile=File(...)):
    try:
        from climada.hazard import Hazard
        from climada.entity import Exposures, ImpactFuncSet
        from climada.engine import ImpactCalc
    except Exception as e: raise HTTPException(501,"CLIMADA runtime is not installed in this free lightweight service. Use the linked Colab/Conda workflow. "+str(e))
    paths=[]
    try:
        import tempfile
        for f in (hazard,exposure,impact_functions):
            data=await f.read()
            if not data or len(data)>MAX_UPLOAD: raise HTTPException(413,"Each CLIMADA HDF5 input must be non-empty and <=100MB.")
            tmp=tempfile.NamedTemporaryFile(suffix=".h5",delete=False);tmp.write(data);tmp.close();paths.append(tmp.name)
        haz=Hazard.from_hdf5(paths[0]);exp=Exposures.from_hdf5(paths[1]);ifs=ImpactFuncSet.from_hdf5(paths[2])
        haz.check();exp.check();ifs.check()
        impact=ImpactCalc(exp,ifs,haz).impact(save_mat=False)
        return {"engine":"CLIMADA","impact_events":int(len(impact.at_event)),"aai_agg":float(impact.aai_agg),"event_losses":np.asarray(impact.at_event).tolist(),"return_period_curve":impact.calc_freq_curve().to_dict() if hasattr(impact,"calc_freq_curve") else None,"note":"CLIMADA-native event-based impact result; verify hazard frequency units, exposure value units, impact-function IDs and HDF5 schema before interpretation."}
    except HTTPException: raise
    except Exception as e: raise HTTPException(422,"CLIMADA impact calculation failed: "+str(e))
    finally:
        import os
        for path in paths:
            try: os.unlink(path)
            except OSError: pass

@app.get("/integrations/eden/status")
def eden_status():
    url=os.getenv("SAHANA_EDEN_URL")
    return {"configured":bool(url),"base_url":url or None,"integration":"Sahana Eden REST resource connector","authentication_configured":bool(os.getenv("SAHANA_EDEN_TOKEN")),"note":"Configure SAHANA_EDEN_URL and SAHANA_EDEN_TOKEN only in the Render environment. Never paste tokens into the public website or source repository.","documentation":"https://sahana-eden.readthedocs.io/en/latest/"}


class VulnerabilityLibraryRequest(BaseModel):
    curves: list[dict[str,Any]]

@app.post("/risk/vulnerability/validate")
def validate_vulnerability_library(body:VulnerabilityLibraryRequest):
    report=[];seen=set()
    for i,row in enumerate(body.curves):
        key=(row.get("hazard_type"),row.get("hazard_subtype"),row.get("intensity_unit"),row.get("asset_type"),row.get("region","global"))
        curve=row.get("curve",[])
        errors=[]
        if not all(key[:4]): errors.append("hazard_type, hazard_subtype, intensity_unit and asset_type are required")
        if key in seen: errors.append("duplicate vulnerability key")
        seen.add(key)
        try:
            pts=sorted((float(p[0]),float(p[1])) for p in curve)
            if len(pts)<2: errors.append("at least two intensity/damage-ratio pairs required")
            if any(not np.isfinite(x) or not np.isfinite(y) or y<0 or y>1 for x,y in pts): errors.append("invalid/non-finite points or damage ratio outside [0,1]")
            if any(pts[j][0]>=pts[j+1][0] for j in range(len(pts)-1)): errors.append("intensity values must be strictly increasing")
            if any(pts[j][1]>pts[j+1][1] for j in range(len(pts)-1)): errors.append("damage ratio is non-monotonic; review physical plausibility")
        except Exception: errors.append("curve must be numeric [intensity, damage_ratio] pairs")
        if not row.get("source"): errors.append("source citation is missing")
        report.append({"index":i,"key":list(key),"valid":not errors,"issues":errors})
    return {"curve_count":len(report),"valid_count":sum(x["valid"] for x in report),"invalid_count":sum(not x["valid"] for x in report),"curves":report,"note":"Structural validation only. A valid curve is not scientifically validated; verify study region, hazard intensity units, building taxonomy, empirical calibration and source licence."}

class MultiHazardRequest(BaseModel):
    hazards: list[dict[str,Any]]
    joint_events: list[dict[str,Any]]=[]
    model: str="independent_additive"

@app.post("/risk/multihazard")
def risk_multihazard(body:MultiHazardRequest):
    if not body.hazards: raise HTTPException(400,"At least one hazard loss-frequency curve is required.")
    individual=[]
    for h in body.hazards:
        rp=np.asarray(h.get("return_periods",[]),dtype=float);ls=np.asarray(h.get("losses",[]),dtype=float)
        if len(rp)<2 or len(rp)!=len(ls) or np.any(rp<=1) or np.any(ls<0) or not np.all(np.isfinite(rp)) or not np.all(np.isfinite(ls)): raise HTTPException(400,"Each hazard requires matching finite loss and return-period arrays (RP >1).")
        order=np.argsort(rp);rp=rp[order];ls=ls[order]
        if len(np.unique(rp))!=len(rp): raise HTTPException(400,"Return periods must be unique within each hazard.")
        p=1/rp
        pc=np.concatenate(([0.0],p[::-1],[1.0]));lc=np.concatenate(([ls[-1]],ls[::-1],[0.0]))
        aal=float(trapezoid(lc,pc))
        individual.append({"hazard":str(h.get("name","unnamed")),"aal":aal,"return_periods":rp.tolist(),"losses":ls.tolist(),"annual_exceedance_probability":p.tolist(),"integration_probability_axis":pc.tolist(),"integration_loss_axis":lc.tolist(),"endpoint_assumptions":{"P0":"largest-return-period loss held constant to zero probability","P1":"zero loss at annual exceedance probability 1"}})
    if body.joint_events:
        expected=0.0;events=[]
        for i,e in enumerate(body.joint_events):
            freq=float(e.get("annual_frequency",0));interaction=float(e.get("interaction_loss",0));parts=e.get("losses",{})
            if freq<0 or interaction<0 or not np.isfinite(freq+interaction) or not isinstance(parts,dict): raise HTTPException(400,"Joint event requires non-negative annual_frequency, interaction_loss and per-hazard losses.")
            total=interaction+sum(float(v) for v in parts.values())
            if not np.isfinite(total) or total<0: raise HTTPException(400,"Joint-event losses must be finite and non-negative.")
            expected+=freq*total;events.append({"event_id":i,"annual_frequency":freq,"losses":parts,"interaction_loss":interaction,"total_loss":total,"expected_annual_contribution":freq*total})
        return {"stage":"Multi-hazard risk","model":"explicit_joint_event_set","joint_expected_annual_loss":expected,"joint_events":events,"single_hazard_aal_diagnostics":individual,"note":"Joint event frequencies must represent mutually exclusive or otherwise correctly specified event rates. Include conditional triggering and interaction losses explicitly; avoid double-counting the same asset loss across event definitions."}
    if body.model!="independent_additive": raise HTTPException(400,"For dependent/cascading hazards provide explicit joint_events; no dependence model is inferred.")
    return {"stage":"Multi-hazard risk","model":"sum_of_hazard_specific_AALs","total_aal":sum(x["aal"] for x in individual),"hazards":individual,"note":"Linearity of expectation for additive hazard-specific losses; does not represent triggering, dependence, compound events, overlapping damage or recovery interactions. Use explicit joint_events for cascades."}

class AggregateRequest(BaseModel):
    results: dict
    admin: dict
    value_fields: list[str]=[]

@app.post("/risk/aggregate")
def risk_aggregate(body:AggregateRequest):
    assets=_features(body.results,"Results");admins=_features(body.admin,"Administrative boundaries")
    output=[]
    for ag,ap,ai in admins:
        sums={k:0.0 for k in body.value_fields};counts=0;selected=0
        for geom,props,idx in assets:
            if not geom.intersects(ag): continue
            if geom.geom_type=="Point": fraction=1.0 if ag.covers(geom) else 0.0
            elif geom.geom_type in ("Polygon","MultiPolygon"):
                proj=Transformer.from_crs("EPSG:4326","EPSG:6933",always_xy=True)
                aa=geom_transform(proj.transform,geom);ii=geom_transform(proj.transform,geom.intersection(ag))
                fraction=min(1.0,ii.area/aa.area) if aa.area else 0.0
            elif geom.geom_type in ("LineString","MultiLineString"):
                geod=CRS.from_epsg(4326).get_geod();den=abs(geod.geometry_length(geom));num=abs(geod.geometry_length(geom.intersection(ag)))
                fraction=min(1.0,num/den) if den else 0.0
            else: fraction=1.0
            if fraction<=0: continue
            counts+=1
            for k in body.value_fields:
                try: sums[k]+=float(props.get(k,0) or 0)*fraction
                except (TypeError,ValueError): pass
        output.append({"type":"Feature","geometry":mapping(ag),"properties":{**ap,"admin_index":ai,"intersecting_assets":counts,**sums}})
    return {"type":"FeatureCollection","features":output,"summary":{"admin_units":len(output),"input_features":len(assets),"aggregation":"point-in-polygon; geodesic line-length and equal-area polygon fraction weighting","value_fields":body.value_fields}}

class UncertaintyRequest(BaseModel):
    mean: float
    standard_deviation: float
    samples: int=10000
    distribution: str="normal"
    lower_bound: float|None=None
    upper_bound: float|None=None
    seed: int=42

@app.post("/risk/uncertainty")
def risk_uncertainty(body:UncertaintyRequest):
    if body.samples<100 or body.samples>200000 or body.standard_deviation<0: raise HTTPException(400,"Samples must be 100–200,000 and standard deviation non-negative.")
    rng=np.random.default_rng(body.seed)
    if body.distribution=="normal": x=rng.normal(body.mean,body.standard_deviation,body.samples)
    elif body.distribution=="lognormal":
        if body.mean<=0: raise HTTPException(400,"Lognormal mean must be positive.")
        sigma2=np.log(1+(body.standard_deviation/body.mean)**2);mu=np.log(body.mean)-sigma2/2;x=rng.lognormal(mu,np.sqrt(sigma2),body.samples)
    elif body.distribution=="uniform":
        if body.lower_bound is None or body.upper_bound is None or body.lower_bound>=body.upper_bound: raise HTTPException(400,"Uniform distribution requires lower_bound < upper_bound.")
        x=rng.uniform(body.lower_bound,body.upper_bound,body.samples)
    else: raise HTTPException(400,"Supported distributions: normal, lognormal, uniform.")
    if body.lower_bound is not None: x=np.maximum(x,body.lower_bound)
    if body.upper_bound is not None: x=np.minimum(x,body.upper_bound)
    return {"samples":body.samples,"distribution":body.distribution,"mean":float(x.mean()),"std":float(x.std(ddof=1)),"p05":float(np.quantile(x,.05)),"p50":float(np.quantile(x,.5)),"p95":float(np.quantile(x,.95)),"min":float(x.min()),"max":float(x.max()),"seed":body.seed,"note":"Uncertainty propagation for a single scalar input only; this is not a complete multivariate probabilistic risk model or a replacement for event-set uncertainty."}


# Optional persistent PostGIS study registry; disabled until DATABASE_URL is configured.
from db_api import router as db_router
app.include_router(db_router)
