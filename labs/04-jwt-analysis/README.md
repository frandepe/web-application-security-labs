# JWT Analysis

## Objective

Identify what a local client learns from a signed token.

## Security concepts

Claim minimization, issuer, audience, subject and expiration.

## Environment

Use the [local store](../../README.md) with synthetic accounts. Scope Burp Suite to `127.0.0.1:3000`. Record the fixture state and API version before starting.

## Target endpoints

Use `/api/v1/secure` and `/api/v1/vulnerable` as prefixes. See [OpenAPI](../../openapi.json) for availability and authorization.

- `POST /login`
- `GET /me`

## Methodology

Use only fixture tokens. Inspect claim names locally without uploading tokens. Record claim names and lifetime, then compare with the profile fields.

## Evidence

Pending manual work. Attach dated, redacted request and response pairs with the mode, fixture and relevant state. Remove tokens and passwords.

## Findings

Pending investigation. Record observed behavior, affected resources, impact and limitations.

## Root cause

Pending analysis. Read the claims policy and verification options. Identify where the current role comes from.

## Remediation

Pending assessment. Describe the smallest change that enforces the intended behavior and identify a regression check.

## Verification

Pending manual verification. Check that the secure payload excludes email and name. Confirm mode separation with the integration suite.

## References

- OWASP Top 10 (2021) — A02:2021 Cryptographic Failures
- OWASP API Security Top 10 (2023) — API2:2023
- [CWE-359](https://cwe.mitre.org/data/definitions/359.html)
- [OWASP indexes](../../README.md#references)
