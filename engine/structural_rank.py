#!/usr/bin/env python3
"""Transparent, dependency-free MCDA screening engine. Not a structural solver."""
import json, math, sys

def main():
    payload=json.load(sys.stdin)
    alternatives=payload.get("alternatives",[])
    criteria=payload.get("criteria",[])
    method=payload.get("method","topsis").lower()
    if not alternatives or not criteria: raise ValueError("alternatives and criteria are required")
    weights=[float(c["weight"]) for c in criteria]
    if any(w<0 for w in weights) or not math.isclose(sum(weights),1.0,abs_tol=1e-6):
        raise ValueError("criterion weights must be non-negative and sum to 1")
    keys=[c["key"] for c in criteria]
    directions=[c.get("direction","benefit") for c in criteria]
    matrix=[]
    for a in alternatives:
        row=[float(a["values"][k]) for k in keys]
        if any(not math.isfinite(v) for v in row): raise ValueError("all values must be finite")
        matrix.append(row)
    n=len(matrix); m=len(keys)
    if method=="weighted":
        scores=[sum((v if directions[j]=="benefit" else -v)*weights[j] for j,v in enumerate(row)) for row in matrix]
    elif method=="topsis":
        norms=[math.sqrt(sum(row[j]**2 for row in matrix)) or 1 for j in range(m)]
        weighted=[[row[j]/norms[j]*weights[j] for j in range(m)] for row in matrix]
        ideal=[max(r[j] for r in weighted) if directions[j]=="benefit" else min(r[j] for r in weighted) for j in range(m)]
        anti=[min(r[j] for r in weighted) if directions[j]=="benefit" else max(r[j] for r in weighted) for j in range(m)]
        scores=[]
        for row in weighted:
            dp=math.sqrt(sum((row[j]-ideal[j])**2 for j in range(m)))
            dm=math.sqrt(sum((row[j]-anti[j])**2 for j in range(m)))
            scores.append(dm/(dp+dm) if dp+dm else 0.0)
    else: raise ValueError("method must be 'weighted' or 'topsis'")
    order=sorted(range(n),key=lambda i:scores[i],reverse=True)
    result=[]
    for rank,i in enumerate(order,1):
        result.append({"rank":rank,"id":alternatives[i].get("id",str(i+1)),"name":alternatives[i].get("name",f"Alternative {i+1}"),"score":scores[i],"values":matrix[i]})
    print(json.dumps({"method":method,"criteria":criteria,"ranking":result,"limitations":["MCDA screening only","No structural response analysis","No hazard or fragility calibration","No code compliance assessment"]},allow_nan=False))
if __name__=="__main__":
    try: main()
    except Exception as exc:
        print(json.dumps({"error":str(exc)})); sys.exit(2)
