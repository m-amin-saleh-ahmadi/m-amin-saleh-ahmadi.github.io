<?php
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
$origin=$_SERVER['HTTP_ORIGIN'] ?? '';\n$allowed=['http://localhost:8000','http://127.0.0.1:8000','https://m-amin-saleh-ahmadi.github.io'];\nif (in_array($origin,$allowed,true)) { header('Access-Control-Allow-Origin: '.$origin); header('Vary: Origin'); }
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }
function respond(int $status, array $body): never { http_response_code($status); echo json_encode($body, JSON_PRETTY_PRINT|JSON_UNESCAPED_SLASHES); exit; }
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
if ($path === '/api/health' && $_SERVER['REQUEST_METHOD'] === 'GET') respond(200, ['status'=>'ok','service'=>'MASA local structural decision API','version'=>'0.1.0','engine'=>'Python stdlib starter']);
if ($path === '/api/rank' && $_SERVER['REQUEST_METHOD'] === 'POST') {
  $raw=file_get_contents('php://input'); $data=json_decode($raw,true);
  if (!is_array($data)) respond(400,['error'=>'Request body must be valid JSON.']);
  $python=getenv('MASA_PYTHON') ?: 'python3';
  $cmd=escapeshellarg($python).' '.escapeshellarg(__DIR__.'/../engine/structural_rank.py');
  $descriptors=[0=>['pipe','r'],1=>['pipe','w'],2=>['pipe','w']];
  $proc=proc_open($cmd,$descriptors,$pipes,__DIR__);
  if (!is_resource($proc)) respond(503,['error'=>'Unable to start Python engine. Check PHP proc_open and Python installation.']);
  fwrite($pipes[0],json_encode($data)); fclose($pipes[0]);
  $out=stream_get_contents($pipes[1]); fclose($pipes[1]); $err=stream_get_contents($pipes[2]); fclose($pipes[2]); $code=proc_close($proc);
  if ($code!==0) respond(422,['error'=>'Calculation engine failed.','detail'=>substr($err,0,2000)]);
  $result=json_decode($out,true); if (!is_array($result)) respond(502,['error'=>'Calculation engine returned invalid JSON.']);
  respond(200,$result);
}
respond(404,['error'=>'Route not found','routes'=>['GET /api/health','POST /api/rank']]);
