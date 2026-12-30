# IDOR and BOLA

## Objective

Check the ownership invariant for customer orders.

## Security concepts

Object authorization and scoped database queries.

## Environment

Use the [local store](../../README.md) with synthetic accounts. Scope Burp Suite to `127.0.0.1:3000`. Record the fixture state and API version before starting.

## Target endpoints

Use `/api/v1/secure` and `/api/v1/vulnerable` as prefixes. See [OpenAPI](../../openapi.json) for availability and authorization.

- `GET /orders`
- `GET /orders/{id}`

## Methodology

Document fixture ownership from the seed and each customer’s own order list. Review the owner filter and the automated isolation test.

## Evidence

Pending manual work. Attach dated, redacted request and response pairs with the mode, fixture and relevant state. Remove tokens and passwords.

## Findings

Pending investigation. Record observed behavior, affected resources, impact and limitations.

## Root cause

Pending analysis. Compare the detail predicate with the list predicate.

## Remediation

Pending assessment. Describe the smallest change that enforces the intended behavior and identify a regression check.

## Verification

Pending manual verification. Check that the secure regression suite covers both the owner and a second customer.

## References

- OWASP Top 10 (2021) — A01:2021 Broken Access Control
- OWASP API Security Top 10 (2023) — API1:2023
- [CWE-639](https://cwe.mitre.org/data/definitions/639.html)
- [OWASP indexes](../../README.md#references)
