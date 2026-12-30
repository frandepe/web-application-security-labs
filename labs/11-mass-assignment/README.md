# Mass Assignment Prevention

## Objective

Define which fields a caller may write.

## Security concepts

Strict request contracts, explicit field mapping and server-owned values.

## Environment

Use the [local store](../../README.md) with synthetic accounts. Scope Burp Suite to `127.0.0.1:3000`. Record the fixture state and API version before starting.

## Target endpoints

Use `/api/v1/secure` and `/api/v1/vulnerable` as prefixes. See [OpenAPI](../../openapi.json) for availability and authorization.

- `POST /register`
- `POST /orders`

## Methodology

Compare input schemas with persisted records. Mark who supplies role, owner, prices and total. Both modes use explicit field mapping.

## Evidence

Pending manual work. Attach dated, redacted request and response pairs with the mode, fixture and relevant state. Remove tokens and passwords.

## Findings

Pending investigation. Record observed behavior, affected resources, impact and limitations.

## Root cause

Pending analysis. Identify where a future unchecked object spread would bypass the contract.

## Remediation

Pending assessment. Describe the smallest change that enforces the intended behavior and identify a regression check.

## Verification

Pending manual verification. Review the regression cases for privileged registration fields and client pricing.

## References

- OWASP Top 10 (2021) — A04:2021 Insecure Design
- OWASP API Security Top 10 (2023) — API3:2023
- [CWE-915](https://cwe.mitre.org/data/definitions/915.html)
- [OWASP indexes](../../README.md#references)
