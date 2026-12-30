# Attack Surface Mapping

## Objective

Build an inventory from the contract and local source.

## Security concepts

Route registration, middleware order, role boundaries and environment-specific endpoints.

## Environment

Use the [local store](../../README.md) with synthetic accounts. Scope Burp Suite to `127.0.0.1:3000`. Record the fixture state and API version before starting.

## Target endpoints

Use `/api/v1/secure` and `/api/v1/vulnerable` as prefixes. See [OpenAPI](../../openapi.json) for availability and authorization.

- `GET /products`
- `GET /catalog/summary`
- `GET /admin/users`

## Methodology

Create a table with method, path, mode, required identity and returned fields. Compare OpenAPI server overrides with router registration and record any discrepancies.

## Evidence

Pending manual work. Attach dated, redacted request and response pairs with the mode, fixture and relevant state. Remove tokens and passwords.

## Findings

Pending investigation. Record observed behavior, affected resources, impact and limitations.

## Root cause

Pending analysis. Review the conditional mount of the development inventory and the admin middleware.

## Remediation

Pending assessment. Describe the smallest change that enforces the intended behavior and identify a regression check.

## Verification

Pending manual verification. Reconcile the inventory with the secure router and mark development-only operations explicitly.

## References

- OWASP Top 10 (2021) — A05:2021 Security Misconfiguration
- OWASP API Security Top 10 (2023) — API9:2023
- [CWE-16](https://cwe.mitre.org/data/definitions/16.html)
- [OWASP indexes](../../README.md#references)
