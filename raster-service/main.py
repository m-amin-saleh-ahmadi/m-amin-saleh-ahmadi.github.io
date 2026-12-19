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
app.add_middleware(CORSMiddleware,allow_origin_regex=r"https://([a-z0-9-]+\.)*(github\.io|vercel\.app)",allow_methods=["GET","POST","OPTIONS"],allow_headers=["*"])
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

@app.get("/health")
def health():
    return {"service":"M.A.S.A. Raster API","status":"ok","version":"1.0.0","capabilities":["geotiff-metadata","raster-clip","zonal-statistics","point-sampling","raster-reprojection","vector-reprojection","geometry-validation"],"limits":{"uploadBytes":MAX_UPLOAD,"pixels":MAX_PIXELS},"storage":"ephemeral in-memory; no uploaded data is persisted"}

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
