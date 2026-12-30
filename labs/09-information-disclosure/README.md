# Information Disclosure

## Objective

Review the data returned to each client.

## Security concepts

Response selection, token contents and error minimization.

## Environment

Use the [local store](../../README.md) with synthetic accounts. Scope Burp Suite to `127.0.0.1:3000`. Record the fixture state and API version before starting.

## Target endpoints

Use `/api/v1/secure` and `/api/v1/vulnerable` as prefixes. See [OpenAPI](../../openapi.json) for availability and authorization.

- `GET /me`
- `GET /admin/users`
- `POST /login`

## Methodology

Inventory field names by role. Compare responses with the profile selection and the token policy.

## Evidence

Pending manual work. Attach dated, redacted request and response pairs with the mode, fixture and relevant state. Remove tokens and passwords.

## Findings

Pending investigation. Record observed behavior, affected resources, impact and limitations.

## Root cause

Pending analysis. Identify fields that have no consumer in the relevant workflow.

## Remediation

Pending assessment. Describe the smallest change that enforces the intended behavior and identify a regression check.

## Verification

Pending manual verification. Check that password hashes and internal exceptions are absent from responses.

## References

- OWASP Top 10 (2021) — A01:2021 Broken Access Control
- OWASP API Security Top 10 (2023) — API3:2023
- [CWE-200](https://cwe.mitre.org/data/definitions/200.html)
- [OWASP indexes](../../README.md#references)
