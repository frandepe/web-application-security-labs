# Security Misconfiguration

## Objective

Review local network and application configuration.

## Security concepts

Loopback publication, network isolation and development routes.

## Environment

Use the [local store](../../README.md) with synthetic accounts. Scope Burp Suite to `127.0.0.1:3000`. Record the fixture state and API version before starting.

## Target endpoints

Use `/api/v1/secure` and `/api/v1/vulnerable` as prefixes. See [OpenAPI](../../openapi.json) for availability and authorization.

- `GET /health`
- `GET /catalog/summary`

## Methodology

Review Compose port mappings, health checks and Dockerfile USER. Inspect running service bindings with docker compose ps. Record only non-sensitive output.

## Evidence

Pending manual work. Attach dated, redacted request and response pairs with the mode, fixture and relevant state. Remove tokens and passwords.

## Findings

Pending investigation. Record observed behavior, affected resources, impact and limitations.

## Root cause

Pending analysis. Map each exposed interface to the configuration that enables it.

## Remediation

Pending assessment. Describe the smallest change that enforces the intended behavior and identify a regression check.

## Verification

Pending manual verification. Confirm the database has no host mapping and only the loopback API port is published.

## References

- OWASP Top 10 (2021) — A05:2021 Security Misconfiguration
- OWASP API Security Top 10 (2023) — API8:2023
- [CWE-16](https://cwe.mitre.org/data/definitions/16.html)
- [OWASP indexes](../../README.md#references)
