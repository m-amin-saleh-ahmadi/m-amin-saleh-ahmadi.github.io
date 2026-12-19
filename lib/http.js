const ALLOWED = [/\.github\.io$/i, /\.vercel\.app$/i, /^https?:\/\/localhost(?::\d+)?$/i, /^https?:\/\/127\.0\.0\.1(?::\d+)?$/i];
function cors(req,res){
 const origin=req.headers.origin||'';
 const ok=ALLOWED.some(re=>re.test(origin));
 res.setHeader('Vary','Origin');
 if(ok) res.setHeader('Access-Control-Allow-Origin',origin);
 res.setHeader('Access-Control-Allow-Methods','GET,POST,OPTIONS');
 res.setHeader('Access-Control-Allow-Headers','Content-Type');
 res.setHeader('Access-Control-Max-Age','86400');
}
function method(req,res,allowed){
 cors(req,res);
 if(req.method==='OPTIONS'){res.status(204).end();return false;}
 if(!allowed.includes(req.method)){res.setHeader('Allow',allowed.join(', '));res.status(405).json({error:'Method not allowed'});return false;}
 return true;
}
function jsonError(res,status,message){return res.status(status).json({error:message});}
function validGeometry(g){
 if(!g||!['Polygon','MultiPolygon'].includes(g.type)||!Array.isArray(g.coordinates))return false;
 const rings=g.type==='Polygon'?g.coordinates:g.coordinates.flat();
 return rings.length>0&&rings.every(r=>Array.isArray(r)&&r.length>=4&&r.every(p=>Array.isArray(p)&&p.length>=2&&Number.isFinite(p[0])&&Number.isFinite(p[1])&&Math.abs(p[0])<=180&&Math.abs(p[1])<=90));
}
module.exports={cors,method,jsonError,validGeometry};