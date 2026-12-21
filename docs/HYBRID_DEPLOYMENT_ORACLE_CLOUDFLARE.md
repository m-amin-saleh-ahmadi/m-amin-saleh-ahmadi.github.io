# M.A.S.A. Hybrid Deployment (Oracle VM + Cloudflare)

This guide deploys the existing `raster-service` FastAPI application and its PostGIS study registry on an Ubuntu ARM64 VM. Cloudflare Pages serves the static GitHub repository; Cloudflare Tunnel publishes the API without exposing PostgreSQL or the API port directly.

## Architecture
- GitHub / Cloudflare Pages: static frontend.
- Oracle Cloud VM: Docker Compose host.
- `db`: PostgreSQL 16 + PostGIS 3.5, private Docker network only.
- `api`: existing FastAPI raster/risk service, private Docker network only.
- `tunnel`: Cloudflare Tunnel sidecar, outbound connection to Cloudflare.

## 1. Provision the VM
Create an Ubuntu 22.04/24.04 ARM64 VM. The Always Free A1 allowance is subject to account/home-region eligibility and capacity; it is not guaranteed. If available, use up to 2 OCPUs and 12 GB RAM. Add an SSH key. Restrict SSH ingress to your trusted IP. Do not open 5432 or 8000 publicly.

Install Docker Engine and Compose using Docker's official instructions:
https://docs.docker.com/engine/install/ubuntu/

## 2. Clone the repository
```bash
git clone https://github.com/m-amin-saleh-ahmadi/m-amin-saleh-ahmadi.github.io.git
cd m-amin-saleh-ahmadi.github.io
```
Merge this deployment branch before deploying from main, or clone this branch explicitly.

## 3. Configure secrets
```bash
cp .env.example .env
openssl rand -hex 32
openssl rand -hex 48
nano .env
chmod 600 .env
```
Set distinct random values for POSTGRES_PASSWORD and DATABASE_WRITE_API_KEY. Obtain CLOUDFLARE_TUNNEL_TOKEN from the Cloudflare Zero Trust dashboard. Never commit .env or expose credentials in browser JavaScript.

## 4. Create the Cloudflare Tunnel
In Cloudflare Zero Trust, create a remotely-managed tunnel named `masa-production-api`. Configure a Public Hostname:
- Hostname: `api.<your-domain>`
- Service: HTTP
- Origin URL: `http://api:8000`

Copy the tunnel token into .env. The hostname requires a domain managed in Cloudflare. Do not create a DNS record pointing directly at the VM.

## 5. Start database and apply schema
```bash
docker compose up -d db
docker compose ps
docker compose run --rm api python db_migrate.py
docker compose up -d --build
```
The migration enables PostGIS and pgcrypto before creating the spatial registry tables.

## 6. Verify
```bash
docker compose ps
docker compose logs --tail=100 api
docker compose logs --tail=100 tunnel
docker compose exec db psql -U masa_app -d masa -c "SELECT PostGIS_Full_Version();"
```
Check:
- `https://api.<your-domain>/health`
- `https://api.<your-domain>/db/status`
- `https://api.<your-domain>/docs`

The database status must report configured and connected. Test that write routes reject requests without a valid API key. Do not mark the deployment live until a test study can be created and read back.

## 7. Cloudflare Pages
Connect the GitHub repository to Cloudflare Pages:
- Production branch: `main`
- Framework preset: None
- Build command: none
- Build output directory: repository root (`.`)

Pages publishes static assets only. Python, PostGIS and raster processing run on the VM. Set the exact production website origin in CORS_ORIGINS.

## 8. Backups and operations
Create an off-VM backup destination before storing authoritative data. A local dump alone is not disaster recovery:
```bash
mkdir -p backups
docker compose exec -T db pg_dump -U masa_app -d masa -Fc > backups/masa_$(date +%F).dump
```
Test restore procedures on a separate database. Monitor disk usage, VM availability, Docker logs, tunnel status and database connections. Configure automated offsite backups, retention, update windows and alerting before production use.

## Security and capacity
- Never expose port 5432 or 8000 publicly.
- Keep secrets out of Git and browser JavaScript.
- Restrict SSH ingress to trusted IP addresses and use key authentication.
- Add application-level user authentication/authorization before opening write operations to public users. The current database API key is a service credential, not an end-user identity system.
- Free compute is quota- and capacity-limited. Oracle may be out of capacity in a home region. Large raster jobs, Monte Carlo runs, PINNs and deep-learning workloads may exceed the free VM's CPU/RAM limits.
- Store large raster products in object storage rather than the VM boot volume.
- Synthetic example data are not validated hazard observations or engineering design data.
