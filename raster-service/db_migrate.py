import os
from pathlib import Path
import psycopg

dsn=os.getenv("DATABASE_URL")
if not dsn:
    raise SystemExit("DATABASE_URL is required. Set it in the service environment; never commit credentials.")
sql=Path(__file__).with_name("sql").joinpath("001_initial_schema.sql").read_text(encoding="utf-8")
with psycopg.connect(dsn, connect_timeout=10) as conn:
    conn.execute(sql)
    conn.execute("""CREATE TABLE IF NOT EXISTS schema_migrations (
      version varchar(100) PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now()
    )""")
    conn.execute("INSERT INTO schema_migrations(version) VALUES (%s) ON CONFLICT DO NOTHING", ("001_initial_schema",))
print("Database schema 001_initial_schema applied successfully.")
