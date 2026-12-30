# Authentication Testing

## Objective

Compare how login handles a failed identity check.

## Security concepts

Uniform errors, dummy password hashing and request limits.

## Environment

Use the [local store](../../README.md) with synthetic accounts. Scope Burp Suite to `127.0.0.1:3000`. Record the fixture state and API version before starting.

## Target endpoints

Use `/api/v1/secure` and `/api/v1/vulnerable` as prefixes. See [OpenAPI](../../openapi.json) for availability and authorization.

- `POST /login`
- `GET /me`

## Methodology

Establish a successful baseline with a fixture. Compare the response format for a failed sign-in and a nonexistent synthetic account. Keep observations separate from timing hypotheses.

## Evidence

Pending manual work. Attach dated, redacted request and response pairs with the mode, fixture and relevant state. Remove tokens and passwords.

## Findings

Pending investigation. Record observed behavior, affected resources, impact and limitations.

## Root cause

Pending analysis. Review where the failure code is selected and which fields reach logs.

## Remediation

Pending assessment. Describe the smallest change that enforces the intended behavior and identify a regression check.

## Verification

Pending manual verification. Check for the same secure status and error code across both failures. Confirm a valid sign-in still returns a usable token.

## References

- OWASP Top 10 (2021) — A07:2021 Identification and Authentication Failures
- OWASP API Security Top 10 (2023) — API2:2023
- [CWE-204](https://cwe.mitre.org/data/definitions/204.html)
- [OWASP indexes](../../README.md#references)
