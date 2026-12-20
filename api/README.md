# API
Run the PHP server from the repository root: `php -S localhost:8000 -t . router.php`.
Routes: `GET /api/health`, `POST /api/rank`.
The API uses PHP process execution to call the Python engine. Restrict this service to localhost unless authentication, authorization, rate limiting, CSRF protections and deployment hardening are added.