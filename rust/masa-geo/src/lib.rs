use wasm_bindgen::prelude::*;
use geo::{Area, BoundingRect, Coord, Geometry, GeometryCollection};
use geojson::GeoJson;
use std::convert::TryInto;

#[wasm_bindgen]
pub fn geojson_bbox(input: &str) -> Result<String, JsValue> {
    let parsed: GeoJson = input.parse().map_err(|e| JsValue::from_str(&format!("Invalid GeoJSON: {e}")))?;
    let geom: Geometry<f64> = match parsed {
        GeoJson::Geometry(g) => g.value.try_into().map_err(|e| JsValue::from_str(&format!("Geometry conversion failed: {e}")))?,
        GeoJson::Feature(f) => f.geometry.ok_or_else(|| JsValue::from_str("Feature has no geometry"))?.value.try_into().map_err(|e| JsValue::from_str(&format!("Geometry conversion failed: {e}")))?,
        GeoJson::FeatureCollection(fc) => {
            let mut geometries = Vec::new();
            for f in fc.features {
                if let Some(g) = f.geometry {
                    let geom: Geometry<f64> = g.value.try_into().map_err(|e| JsValue::from_str(&format!("Geometry conversion failed: {e}")))?;
                    geometries.push(geom);
                }
            }
            Geometry::GeometryCollection(GeometryCollection(geometries))
        }
    };
    let rect = geom.bounding_rect().ok_or_else(|| JsValue::from_str("Geometry has no coordinate bounds"))?;
    let min = rect.min();
    let max = rect.max();
    serde_json::to_string(&[min.x, min.y, max.x, max.y]).map_err(|e| JsValue::from_str(&e.to_string()))
}

#[wasm_bindgen]
pub fn planar_area_square_units(input: &str) -> Result<f64, JsValue> {
    let parsed: GeoJson = input.parse().map_err(|e| JsValue::from_str(&format!("Invalid GeoJSON: {e}")))?;
    let geom: Geometry<f64> = match parsed {
        GeoJson::Geometry(g) => g.value.try_into().map_err(|e| JsValue::from_str(&format!("Geometry conversion failed: {e}")))?,
        GeoJson::Feature(f) => f.geometry.ok_or_else(|| JsValue::from_str("Feature has no geometry"))?.value.try_into().map_err(|e| JsValue::from_str(&format!("Geometry conversion failed: {e}")))?,
        GeoJson::FeatureCollection(_) => return Err(JsValue::from_str("Pass one geometry or feature at a time")),
    };
    Ok(geom.unsigned_area())
}
