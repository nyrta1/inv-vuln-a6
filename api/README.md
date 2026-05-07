# University Secure Enrollment API (MVP)

Production-style FastAPI backend for enrollment, application approval, grades, and performance tracking with enterprise security controls.

## Stack
- Python, FastAPI, SQLAlchemy 2.0, Alembic
- PostgreSQL, Redis
- Nginx reverse proxy
- ELK (Elasticsearch, Logstash, Kibana) for logs
- Prometheus + Grafana for metrics
- Pytest

## Project Structure
- `app/api/v1`: versioned REST routes
- `app/core`: config, security, middleware, exception handling, logging
- `app/db`: SQLAlchemy base and async session
- `app/models`: ORM entities
- `app/schemas`: pydantic request/response models
- `app/services`: business services (auth, audit)
- `alembic`: migrations
- `scripts`: seed scripts
- `tests`: pytest tests
- `docker`: nginx/logstash/prometheus/grafana configs

## Run
1. Copy `.env.example` to `.env` and set real secrets.
2. Start stack:
   - `docker compose up --build`
3. Run migration:
   - `docker compose exec api alembic upgrade head`
4. Seed data:
   - `docker compose exec api python scripts/seed.py`

## API Docs
- Swagger UI: [http://localhost/docs](http://localhost/docs)
- OpenAPI JSON: [http://localhost/openapi.json](http://localhost/openapi.json)

## Security Decisions
- JWT access + refresh with token type separation.
- Bcrypt password hashing and password complexity policy.
- RBAC using role checks (`student`, `teacher`, `dean_admin`).
- Account lockout after failed logins.
- Redis-backed IP rate limiting middleware.
- Pydantic validation on all request DTOs.
- Centralized exception handling to prevent sensitive leakage.
- Secure headers and strict CORS configuration.
- Request ID tracing with `X-Request-ID`.
- Soft delete support via `deleted_at`.
- Structured JSON logging for audit and SIEM ingestion.
- ORM-based data access in application layer (no raw SQL in business paths).

## OWASP Top 10 Mapping
- A01 Broken Access Control: role dependencies + ownership checks for grade updates.
- A02 Cryptographic Failures: bcrypt hashing, signed JWTs, secret key from env.
- A03 Injection: SQLAlchemy ORM + pydantic validation.
- A04 Insecure Design: layered architecture, explicit service boundaries, least privilege.
- A05 Security Misconfiguration: env-based config, secure headers, proxy hardening in Nginx.
- A06 Vulnerable Components: pinned container images and dependency scanning recommendation.
- A07 Identification and Authentication Failures: account lock, login audit, refresh revocation.
- A08 Software/Data Integrity Failures: migration/version control and immutable container builds.
- A09 Security Logging and Monitoring Failures: audit logs + ELK + Prometheus metrics.
- A10 Server-Side Request Forgery: no outbound arbitrary URL fetch paths exposed by API.

## Audit Logging Strategy
Audit events captured:
- login success/failure and suspicious auth patterns
- failed authorization attempts
- grade assign/update operations
- application approval/rejection
- role-sensitive operations

Privacy and security constraints:
- never log passwords, tokens, or sensitive personal payloads
- logs are structured JSON for machine analysis
- request correlation via request ID

## Monitoring Architecture
- `/metrics` endpoint exposed by FastAPI + Prometheus instrumentator.
- Prometheus scrapes request latency, status code counters, throughput.
- Grafana uses provisioned Prometheus datasource for dashboards.
- ELK visualizes security events and audit activity.

## API Examples (curl)
Register:
- `curl -X POST http://localhost/api/v1/auth/register -H "Content-Type: application/json" -d "{\"email\":\"student1@uni.local\",\"password\":\"StrongPass123\",\"role\":\"student\"}"`

Login:
- `curl -X POST http://localhost/api/v1/auth/login -H "Content-Type: application/json" -d "{\"email\":\"student1@uni.local\",\"password\":\"StrongPass123\"}"`

Submit application:
- `curl -X POST http://localhost/api/v1/applications -H "Authorization: Bearer <ACCESS_TOKEN>" -H "Content-Type: application/json" -d "{\"faculty\":\"Engineering\",\"group_name\":\"SE-24-1\"}"`

Approve application (dean admin):
- `curl -X POST http://localhost/api/v1/applications/<APPLICATION_ID>/review -H "Authorization: Bearer <DEAN_TOKEN>" -H "Content-Type: application/json" -d "{\"status\":\"approved\"}"`

Assign grade (teacher):
- `curl -X POST http://localhost/api/v1/grades -H "Authorization: Bearer <TEACHER_TOKEN>" -H "Content-Type: application/json" -d "{\"student_id\":\"<UUID>\",\"course_id\":\"<UUID>\",\"value\":93,\"comment\":\"Excellent\"}"`

## CSRF Note
This API uses bearer tokens and is designed for stateless clients. If cookies are introduced, enable CSRF tokens and same-site cookie policies.

## Testing
- `pytest -q`
- Existing tests include:
  - auth validation
  - unauthorized access checks
  - grade access placeholder test

## Deployment Notes
- Place secrets in a secure secret manager in production.
- Enable TLS termination at Nginx/load balancer.
- Restrict CORS origins to trusted frontends.
- Add image signing and CI security scanning.
