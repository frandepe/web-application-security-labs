# Web Application Security Labs

A local REST store for studying application security with synthetic data. Compare the same workflow under two policies, trace a decision through the TypeScript source, and write a regression check for the intended behavior.

## Educational objectives

- Capture HTTP exchanges and identify trust boundaries between the client, API and database.
- Distinguish authentication, role checks and resource ownership.
- Compare the API contract with runtime behavior and database constraints.
- Document reproducible findings using your own evidence.

## Architecture

```text
curl / Burp Suite -> 127.0.0.1:3000 -> Express (node user)
                                      |-- /api/v1/secure     -> secure schema
                                      |-- /api/v1/vulnerable -> vulnerable schema
                                                  PostgreSQL at db:5432 on storage
```

Compose runs two containers. The API joins the default network and an internal storage network. The database joins only storage and publishes no host port. The API binds all container interfaces inside Compose. Host publication is restricted to IPv4 loopback. Native execution defaults to loopback.

[Store routes](api/src/routes/store.ts) create a router per mode with its own Prisma client and policy. The schemas share a PostgreSQL role and a process, so isolation depends on application routing. Each mode has a separate ephemeral signing key and JWT audience. Restarting the API invalidates tokens. Both variants hash passwords with salted scrypt and verify token signatures. Authentication loads the current role from the corresponding store.

| Topic | [Secure policy](api/src/secure/policy.ts) | [Vulnerable policy](api/src/vulnerable/policy.ts) |
| --- | --- | --- |
| HTTP | Explicit no-store and nosniff | Default headers |
| Registration | 12–128 characters | 1–128 characters |
| Checkout | Integer quantity 1–10 | Coercion and a ceiling of 100 |
| Login | Generic credential failure | Account-specific failure |
| JWT | Minimal identity | Additional name and email |
| Inventory summary | Route excluded | Development route available |
| Order detail | Owner-scoped query | Missing ownership constraint |
| Registration and login | Separate budgets of 10 requests per minute per process | No application budget |

The window is shared by local callers of each protected operation. A 429 response includes Retry-After. Both routers use strict writable fields, Prisma queries and administrative role checks. Labs 07–13 also include control reviews and regression exercises. The SQL and mass assignment exercises focus on prevention.

## Technology stack

Node.js 22 LTS, strict TypeScript, Express 5, Zod 4, Prisma 6, PostgreSQL 17, JSON Web Tokens, Docker Compose, Vitest, ESLint, Prettier and OpenAPI 3.0. See the [manifest](api/package.json) and [lockfile](api/package-lock.json). The manifest pins two transitive Prisma configuration dependencies to patched versions. Recheck generation and migration deployment when upgrading Prisma.

## Prerequisites

Use a recent Docker Engine with Linux containers, Compose v2, a free local TCP port 3000 and an HTTP client. Initial builds require network access for image layers, OS packages and npm dependencies. Runtime requires only the local services.

## Installation

Run from the project root. Compose has local defaults for a fresh checkout. To customize them, copy [.env.example](.env.example) to `.env` before the first launch. Set API_PORT and use a URL-safe alphanumeric POSTGRES_PASSWORD. Keep the password consistent with the initialized volume.

```sh
docker compose up --build
```

In another terminal, check readiness and the catalog.

```sh
curl http://127.0.0.1:3000/health
curl http://127.0.0.1:3000/api/v1/secure/products
```

For Burp Suite, limit scope to the loopback server. Send requests through the local listener or import the contract into an HTTP client. Set the port in the contract if you changed API_PORT. Use one session per mode.

## Docker commands

| Command | Purpose |
| --- | --- |
| `docker compose config -q` | Validate the configuration |
| `docker compose up --build -d` | Build and start in the background |
| `docker compose ps` | Inspect readiness and published addresses |
| `docker compose logs --tail 50 api` | Review startup and HTTP status logs |
| `docker compose restart api` | Restart the API and rotate keys |
| `docker compose down` | Stop services and preserve the volume |

## Database initialization

After PostgreSQL reports readiness, [startup](api/src/migrate.ts) applies the [migration](api/prisma/migrations/001_store/migration.sql) to each schema. The [seed](api/src/seed.ts) populates each empty store in a transaction. Restarting preserves existing records. Each store starts with three users, three products and two customer orders. Use returned IDs because sequence values can change.

The [schema](api/prisma/schema.prisma) links users to orders and products to order items. A composite key prevents duplicate product lines. Prices and totals use integer USD cents. Checkout reserves stock atomically, snapshots prices and rolls back the cart on failure. Both modes accept up to ten distinct products per order.

## Available endpoints

Use the [OpenAPI contract](openapi.json) for JSON schemas. Prefix each path with `/api/v1/secure` or `/api/v1/vulnerable`. Readiness is at `GET /health` without a prefix.

| Method | Path | Access and purpose |
| --- | --- | --- |
| POST | /register | Public customer registration |
| POST | /login | Public token issuance |
| GET | /me | Current profile |
| GET | /products?q=Mouse | Public catalog with optional search |
| GET | /products/{id} | Public product details |
| POST | /orders | Authenticated checkout |
| GET | /orders | Current customer's orders |
| GET | /orders/{id} | Authenticated detail, owner check in secure mode |
| GET | /admin/users | ADMIN profile list |
| PATCH | /admin/products/{id} | ADMIN stock replacement |
| GET | /catalog/summary | Public development inventory in vulnerable mode only |

Send JSON with Content-Type application/json. The body limit is 16 KiB. Successful responses use `{"data":...}` and errors use `{"error":{"code":"..."}}`. Copy the login response's data.token into `Authorization: Bearer <token>` for private routes. Tokens expire after 15 minutes. Example login and checkout bodies, in order:

```json
{"email":"alice@example.test","password":"LocalStore!2026"}
```

```json
{"items":[{"productId":1,"quantity":1}]}
```

## Test accounts

Both schemas use the password `LocalStore!2026` for all three synthetic accounts.

| Email | Role | Initial state |
| --- | --- | --- |
| alice@example.test | USER | One keyboard order |
| bob@example.test | USER | One order for two mice |
| morgan@example.test | ADMIN | Inventory and profile administration |

## Laboratory index

Start with the first six worksheets. Each reserves space for personal evidence and verification.

- [01 HTTP Interception](labs/01-http-interception/README.md)
- [02 Input Validation](labs/02-input-validation/README.md)
- [03 Authentication Testing](labs/03-authentication-testing/README.md)
- [04 JWT Analysis](labs/04-jwt-analysis/README.md)
- [05 Attack Surface Mapping](labs/05-attack-surface-mapping/README.md)
- [06 Endpoint Discovery](labs/06-endpoint-discovery/README.md)
- [07 Broken Access Control](labs/07-broken-access-control/README.md)
- [08 IDOR and BOLA](labs/08-idor-bola/README.md)
- [09 Information Disclosure](labs/09-information-disclosure/README.md)
- [10 SQL Injection Prevention](labs/10-sql-injection/README.md)
- [11 Mass Assignment Prevention](labs/11-mass-assignment/README.md)
- [12 Security Misconfiguration](labs/12-security-misconfiguration/README.md)
- [13 Rate Limiting](labs/13-rate-limiting/README.md)

## Developer checks

With Compose running, use a disposable lab volume. The following one-off container builds the test tooling from the locked dependencies. It runs on the existing internal network without publishing another port. Tests launch an ephemeral HTTP listener and create and remove temporary records in the secure schema.

```sh
docker compose run --rm --user node -v ./api:/work:ro -w /tmp api sh -ec 'mkdir checks && cd checks && cp -r /work/src /work/tests /work/prisma /work/*.json /work/eslint.config.js . && npm ci && npm run generate && npm run typecheck && npm run lint && npx prettier --check src tests && npm run build && npm test'
```

For native development use Node 22 and a separate, disposable local PostgreSQL 17 database. Set DATABASE_URL to the local database URL in your shell. From `api/`, run `npm ci`, `npm run generate`, `npm run build` and `npm start`. In another terminal with the same environment run `npm run typecheck`, `npm run lint`, `npx prettier --check src tests` and `npm test`. Tests require both migrated and seeded schemas.

## Environment reset

This removes the project's database volume and discards all local changes to the fixtures. Save redacted evidence first.

```sh
docker compose down --volumes
docker compose up --build
```

## Security disclaimer

Use this intentionally weakened application only on an isolated workstation with test data. Keep the loopback binding, avoid tunnels and external proxies, and restrict exercises to your own lab. Treat captures as sensitive and remove credentials, tokens and identifiers before sharing.

## References

- [OWASP Top 10, 2021 edition](https://owasp.org/Top10/2021/)
- [OWASP API Security Top 10, 2023 edition](https://owasp.org/API-Security/editions/2023/en/0x11-t10/)
- [OWASP Web Security Testing Guide](https://owasp.org/www-project-web-security-testing-guide/)
- [CWE catalog](https://cwe.mitre.org/)
