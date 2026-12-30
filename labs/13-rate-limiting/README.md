# Rate Limiting

## Objective

Evaluate the local request budget.

## Security concepts

Fixed windows, resource consumption and retry feedback.

## Environment

Use the [local store](../../README.md) with synthetic accounts. Scope Burp Suite to `127.0.0.1:3000`. Record the fixture state and API version before starting.

## Target endpoints

Use `/api/v1/secure` and `/api/v1/vulnerable` as prefixes. See [OpenAPI](../../openapi.json) for availability and authorization.

- `POST /login`
- `POST /register`

## Methodology

Read the per-route budget and run the automated window test. Note how a process restart affects counters.

## Evidence

Pending manual work. Attach dated, redacted request and response pairs with the mode, fixture and relevant state. Remove tokens and passwords.

## Findings

Pending investigation. Record observed behavior, affected resources, impact and limitations.

## Root cause

Pending analysis. Review the scope of the counter and identify which middleware executes before it.

## Remediation

Pending assessment. Describe the smallest change that enforces the intended behavior and identify a regression check.

## Verification

Pending manual verification. Check the secure 429 response and Retry-After header. Document any assumptions about shared clients.

## References

- OWASP Top 10 (2021) — A07:2021 Identification and Authentication Failures
- OWASP API Security Top 10 (2023) — API4:2023
- [CWE-770](https://cwe.mitre.org/data/definitions/770.html)
- [OWASP indexes](../../README.md#references)
