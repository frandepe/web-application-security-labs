# SQL Injection Prevention

## Objective

Review how search input reaches the database.

## Security concepts

Parameterized queries and separation of input from query structure.

## Environment

Use the [local store](../../README.md) with synthetic accounts. Scope Burp Suite to `127.0.0.1:3000`. Record the fixture state and API version before starting.

## Target endpoints

Use `/api/v1/secure` and `/api/v1/vulnerable` as prefixes. See [OpenAPI](../../openapi.json) for availability and authorization.

- `GET /products?q=Mouse`

## Methodology

Trace a normal search from Zod to Prisma. Document the query shape and distinguish pattern matching from SQL execution. Both variants use the ORM.

## Evidence

Pending manual work. Attach dated, redacted request and response pairs with the mode, fixture and relevant state. Remove tokens and passwords.

## Findings

Pending investigation. Record observed behavior, affected resources, impact and limitations.

## Root cause

Pending analysis. Review whether the store uses any string-built SQL. Record conclusions only after inspection.

## Remediation

Pending assessment. Describe the smallest change that enforces the intended behavior and identify a regression check.

## Verification

Pending manual verification. Confirm that normal and empty searches return the documented shape and review query construction after changes.

## References

- OWASP Top 10 (2021) — A03:2021 Injection
- OWASP API Security Top 10 (2023) — API8:2023
- [CWE-89](https://cwe.mitre.org/data/definitions/89.html)
- [OWASP indexes](../../README.md#references)
