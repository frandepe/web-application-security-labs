# HTTP Interception

## Objective

Trace a public request and a private response through the local proxy.

## Security concepts

HTTP framing, request headers, response caching and browser content handling.

## Environment

Use the [local store](../../README.md) with synthetic accounts. Scope Burp Suite to `127.0.0.1:3000`. Record the fixture state and API version before starting.

## Target endpoints

Use `/api/v1/secure` and `/api/v1/vulnerable` as prefixes. See [OpenAPI](../../openapi.json) for availability and authorization.

- `GET /products`
- `GET /me`

## Methodology

Capture one catalog request and one profile request per mode. Record the method, path, status, content type and cache directives. Redact authorization before exporting anything.

## Evidence

Pending manual work. Attach dated, redacted request and response pairs with the mode, fixture and relevant state. Remove tokens and passwords.

## Findings

Pending investigation. Record observed behavior, affected resources, impact and limitations.

## Root cause

Pending analysis. Compare the profile headers with the secure middleware in the store router. Identify which responses contain personal fields.

## Remediation

Pending assessment. Describe the smallest change that enforces the intended behavior and identify a regression check.

## Verification

Pending manual verification. Repeat with a new token and check for explicit cache and content-type controls on the secure routes.

## References

- OWASP Top 10 (2021) — A05:2021 Security Misconfiguration
- OWASP API Security Top 10 (2023) — API8:2023
- [CWE-525](https://cwe.mitre.org/data/definitions/525.html)
- [OWASP indexes](../../README.md#references)
