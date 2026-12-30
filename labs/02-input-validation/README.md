# Input Validation

## Objective

Compare transport types and business constraints during checkout.

## Security concepts

Strict JSON types, bounded quantities, validation before transactions.

## Environment

Use the [local store](../../README.md) with synthetic accounts. Scope Burp Suite to `127.0.0.1:3000`. Record the fixture state and API version before starting.

## Target endpoints

Use `/api/v1/secure` and `/api/v1/vulnerable` as prefixes. See [OpenAPI](../../openapi.json) for availability and authorization.

- `POST /orders`
- `GET /products/{id}`

## Methodology

Record stock for a seeded product. Start with one unit, then vary only the JSON type of the quantity. Record stock after each request. Reset before repeating stateful comparisons.

## Evidence

Pending manual work. Attach dated, redacted request and response pairs with the mode, fixture and relevant state. Remove tokens and passwords.

## Findings

Pending investigation. Record observed behavior, affected resources, impact and limitations.

## Root cause

Pending analysis. Trace the quantity schema in each policy and the constraints in the migration. Distinguish a validation error from a stock conflict.

## Remediation

Pending assessment. Describe the smallest change that enforces the intended behavior and identify a regression check.

## Verification

Pending manual verification. Check that the secure route rejects non-integers and quantities outside 1–10 before inventory changes.

## References

- OWASP Top 10 (2021) — A04:2021 Insecure Design
- OWASP API Security Top 10 (2023) — API6:2023
- [CWE-20](https://cwe.mitre.org/data/definitions/20.html)
- [OWASP indexes](../../README.md#references)
