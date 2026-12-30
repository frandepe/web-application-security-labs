# Endpoint Discovery

## Objective

Verify the lifecycle of one documented development route.

## Security concepts

Route existence, fallback handling and the difference between missing and protected resources.

## Environment

Use the [local store](../../README.md) with synthetic accounts. Scope Burp Suite to `127.0.0.1:3000`. Record the fixture state and API version before starting.

## Target endpoints

Use `/api/v1/secure` and `/api/v1/vulnerable` as prefixes. See [OpenAPI](../../openapi.json) for availability and authorization.

- `GET /catalog/summary`
- `GET /products`
- `GET /me`

## Methodology

Use the three listed routes as a fixed checklist. Record response status, envelope and exposed fields under both prefixes. Use the catalog as a connectivity control.

## Evidence

Pending manual work. Attach dated, redacted request and response pairs with the mode, fixture and relevant state. Remove tokens and passwords.

## Findings

Pending investigation. Record observed behavior, affected resources, impact and limitations.

## Root cause

Pending analysis. Locate the development route and the final Express fallback. Identify the condition controlling availability.

## Remediation

Pending assessment. Describe the smallest change that enforces the intended behavior and identify a regression check.

## Verification

Pending manual verification. Confirm the secure inventory excludes the summary and that the ordinary catalog remains accessible.

## References

- OWASP Top 10 (2021) — A05:2021 Security Misconfiguration
- OWASP API Security Top 10 (2023) — API9:2023
- [CWE-489](https://cwe.mitre.org/data/definitions/489.html)
- [OWASP indexes](../../README.md#references)
