# Broken Access Control

## Objective

Review role enforcement on administrative operations.

## Security concepts

Function-level permissions and least privilege.

## Environment

Use the [local store](../../README.md) with synthetic accounts. Scope Burp Suite to `127.0.0.1:3000`. Record the fixture state and API version before starting.

## Target endpoints

Use `/api/v1/secure` and `/api/v1/vulnerable` as prefixes. See [OpenAPI](../../openapi.json) for availability and authorization.

- `GET /admin/users`
- `PATCH /admin/products/{id}`

## Methodology

Draft a matrix for anonymous, USER and ADMIN callers. Use read-only observations first. Record the original stock before any authorized change.

## Evidence

Pending manual work. Attach dated, redacted request and response pairs with the mode, fixture and relevant state. Remove tokens and passwords.

## Findings

Pending investigation. Record observed behavior, affected resources, impact and limitations.

## Root cause

Pending analysis. Trace the role lookup and middleware order for each route.

## Remediation

Pending assessment. Describe the smallest change that enforces the intended behavior and identify a regression check.

## Verification

Pending manual verification. Compare the matrix with the admin regression test and restore fixture stock.

## References

- OWASP Top 10 (2021) — A01:2021 Broken Access Control
- OWASP API Security Top 10 (2023) — API5:2023
- [CWE-862](https://cwe.mitre.org/data/definitions/862.html)
- [OWASP indexes](../../README.md#references)
