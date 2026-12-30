# Lab 01 — HTTP Interception

## Overview

This laboratory explores HTTP request and response interception, security header analysis, and the potential risks associated with insecure HTTP configurations.

Two implementations of the same local e-commerce API were compared using Burp Suite: a secure implementation and an intentionally vulnerable implementation.

## Objective

- Intercept and analyze public and authenticated HTTP requests.
- Compare security controls between secure and vulnerable implementations.
- Identify missing HTTP security headers.
- Assess potential security risks based on data sensitivity.
- Identify the root cause through manual source code review.
- Recommend appropriate security controls and verify their presence.

## Security concepts

- HTTP framing
- HTTP request and response headers
- Authentication and authorization
- Response caching
- MIME types and MIME sniffing
- Security misconfiguration
- Security hardening
- Data sensitivity
- Risk assessment
- Defense in depth

## Environment

| Component        | Description                  |
| ---------------- | ---------------------------- |
| Date             | 2026-12-30                   |
| Operating system | Kali Linux                   |
| Testing tool     | Burp Suite Community Edition |
| Additional tool  | curl                         |
| Backend          | Node.js, Express, TypeScript |
| Database         | PostgreSQL                   |
| Infrastructure   | Docker Compose               |
| Target           | `http://127.0.0.1:3000`      |
| Test accounts    | Synthetic local accounts     |
| Testing scope    | Authorized local laboratory  |

See the [local store documentation](../../README.md) for environment setup.

All testing was conducted against an isolated local laboratory using synthetic data.

## Target endpoints

| Method | Secure                    | Vulnerable                    |
| ------ | ------------------------- | ----------------------------- |
| GET    | `/api/v1/secure/products` | `/api/v1/vulnerable/products` |
| GET    | `/api/v1/secure/me`       | `/api/v1/vulnerable/me`       |
| POST   | `/api/v1/secure/login`    | `/api/v1/vulnerable/login`    |

The login endpoints were used to establish authenticated sessions.

See the [OpenAPI specification](../../openapi.json) for additional endpoint information.

## Methodology

1. Intercept unauthenticated requests to the public product catalog.
2. Compare HTTP response headers between both implementations.
3. Request authenticated resources without providing credentials.
4. Establish authenticated sessions using synthetic accounts.
5. Inspect authenticated profile responses.
6. Evaluate potential risks based on the sensitivity of returned information.
7. Perform manual source code review to identify the root cause.
8. Recommend appropriate security controls.
9. Verify the secure implementation using a different account and a new authentication session.

Authentication tokens and passwords must be redacted from all published evidence.

## Evidence

### E01 — Public catalog comparison

Two unauthenticated GET requests were performed against the public product catalog.

#### Secure endpoint

`GET /api/v1/secure/products`

![Secure catalog response](./evidence/01-secure-products.png)

#### Vulnerable endpoint

`GET /api/v1/vulnerable/products`

![Vulnerable catalog response](./evidence/02-vulnerable-products.png)

#### Observations

| Control                | Secure           | Vulnerable       |
| ---------------------- | ---------------- | ---------------- |
| HTTP status            | 200 OK           | 200 OK           |
| Content-Type           | application/json | application/json |
| Cache-Control          | no-store         | Absent           |
| X-Content-Type-Options | nosniff          | Absent           |

The secure implementation includes explicit caching and content-type security controls that are absent from the vulnerable implementation.

However, the absence of restrictive cache directives on a public product catalog does not necessarily represent a security vulnerability.

### E02 — Unauthenticated profile requests

Two unauthenticated requests were performed against the profile endpoint to evaluate authentication enforcement and response headers.

#### Secure endpoint

`GET /api/v1/secure/me`

![Secure unauthenticated profile response](./evidence/03-secure-profile-unauthenticated.png)

#### Vulnerable endpoint

`GET /api/v1/vulnerable/me`

![Vulnerable unauthenticated profile response](./evidence/05-vulnerable-profile-unauthenticated.png)

#### Observations

| Control                         | Secure           | Vulnerable       |
| ------------------------------- | ---------------- | ---------------- |
| HTTP status                     | 401 Unauthorized | 401 Unauthorized |
| Unauthenticated access rejected | Yes              | Yes              |
| Cache-Control                   | no-store         | Absent           |
| X-Content-Type-Options          | nosniff          | Absent           |

Both implementations rejected unauthenticated access to the profile endpoint.

No authentication failure was identified during this test.

### E03 — Authenticated profile requests

Authenticated requests were performed using valid JWTs obtained through the corresponding login endpoints.

The synthetic account `alice@example.test` was used in both implementations.

#### Secure endpoint

`GET /api/v1/secure/me`

![Secure authenticated profile response](./evidence/04-secure-profile-authenticated.png)

#### Vulnerable endpoint

`GET /api/v1/vulnerable/me`

![Vulnerable authenticated profile response](./evidence/06-vulnerable-profile-authenticated.png)

#### Observations

| Control                      | Secure           | Vulnerable       |
| ---------------------------- | ---------------- | ---------------- |
| HTTP status                  | 200 OK           | 200 OK           |
| Content-Type                 | application/json | application/json |
| Cache-Control                | no-store         | Absent           |
| X-Content-Type-Options       | nosniff          | Absent           |
| Profile information returned | Yes              | Yes              |

Both implementations returned the authenticated user's profile, including:

- User identifier
- Name
- Email address
- Assigned role
- Account creation timestamp
- Account modification timestamp

The vulnerable implementation returned personal information without explicit caching or MIME-sniffing protection headers.

## Findings

### F01 — Missing explicit cache control on sensitive responses

| Attribute                     | Description                 |
| ----------------------------- | --------------------------- |
| Classification                | Security Misconfiguration   |
| Reference                     | CWE-525                     |
| Affected endpoint             | `GET /api/v1/vulnerable/me` |
| Configuration weakness        | Confirmed                   |
| Actual information disclosure | Not demonstrated            |

#### Description

The vulnerable implementation returns authenticated profile information without an explicit `Cache-Control` directive.

Depending on client behavior and caching conditions, sensitive information could potentially be retained and subsequently exposed.

The absence of this header does not establish that the response was actually cached or disclosed.

#### Potential impact

- Unintended retention of personal information.
- Potential exposure of sensitive information on shared devices.
- Reduced control over the storage of authenticated responses.

#### Contextual assessment

The public product catalog also lacks explicit cache directives.

However, public product information is less sensitive than authenticated profile information. Controlled caching may be beneficial for application performance.

Cache policies should therefore be determined according to resource sensitivity and application requirements.

### F02 — Missing MIME-sniffing protection

| Attribute                | Description                              |
| ------------------------ | ---------------------------------------- |
| Classification           | Security Misconfiguration                |
| Affected endpoints       | Vulnerable catalog and profile endpoints |
| Missing security control | Confirmed                                |
| Exploitability           | Not demonstrated                         |

#### Description

The vulnerable implementation does not include the following response header:

```http
X-Content-Type-Options: nosniff
```

This header restricts MIME-type reinterpretation and prevents incompatible MIME types from being accepted in certain browser resource-loading contexts.

Its absence represents a security hardening deficiency.

#### Potential impact

- Increased risk of unintended content interpretation in applicable browser contexts.
- Reduced protection against certain content-type confusion scenarios.

Both tested endpoints returned the expected JSON content type.

No unintended script execution, MIME-type confusion or Cross-Site Scripting (XSS) vulnerability was demonstrated.

### Assessment limitations

The investigation confirmed missing HTTP security controls but did not demonstrate successful exploitation.

Specifically:

- No authentication failure was identified during the performed tests.
- No unauthorized access to another user's information was demonstrated.
- No actual cache-based information disclosure was observed.
- No browser-based exploitation of MIME sniffing was demonstrated.
- Authorization controls were not comprehensively assessed.

The findings should therefore be interpreted as confirmed configuration weaknesses with potential security consequences.

## Root cause

Manual source code review identified a conditional middleware within the Express store router.

```typescript
if (mode === "secure") {
  router.use((_req, res, next) => {
    res.set({
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    });
    next();
  });
}
```

The middleware is registered only when the application operates in secure mode.

Requests handled by the vulnerable router do not receive these security headers through this middleware.

The source code review confirmed the root cause of the behavior previously observed through dynamic testing with Burp Suite.

The configuration difference is intentional and was designed for educational purposes.

## Remediation

The recommended approach is to implement security controls according to their purpose and the sensitivity of the returned information.

### Content-type protection

Apply the following header globally through middleware:

```http
X-Content-Type-Options: nosniff
```

Ensure that all responses declare the appropriate `Content-Type`.

This provides a consistent content-type security policy without unnecessarily restricting response caching.

### Cache control

Apply explicit cache restrictions selectively to responses containing sensitive information.

```http
Cache-Control: no-store
```

Recommended policies:

| Resource                        | Cache policy       |
| ------------------------------- | ------------------ |
| Authentication responses        | no-store           |
| User profiles                   | no-store           |
| Order history                   | no-store           |
| Administrative user information | no-store           |
| Public product catalog          | Controlled caching |

For public resources, cache duration should be determined according to business requirements, data freshness and application architecture.

This approach balances security requirements with application performance.

### Implementation status

The proposed selective caching policy was not implemented during this laboratory.

The intentionally vulnerable implementation was preserved to maintain laboratory reproducibility.

The existing secure implementation was used as a reference for security control verification.

## Verification

### E04 — Secure profile verification with a new session

**Endpoint:** `GET /api/v1/secure/me`

**Test account:** `bob@example.test`

A new authentication session was established using a different synthetic account.

The purpose of this test was to verify that the expected security controls remained present across different authenticated sessions.

![Secure profile verification](./evidence/07-secure-profile-verification.png)

### Verification results

| Verification criterion                        | Result |
| --------------------------------------------- | ------ |
| HTTP status is 200 OK                         | PASS   |
| Profile corresponds to the authenticated user | PASS   |
| Cache-Control: no-store                       | PASS   |
| X-Content-Type-Options: nosniff               | PASS   |
| Correct JSON Content-Type                     | PASS   |

All verification criteria were satisfied.

The secure implementation consistently returned the expected security headers when tested with a different user and a new authentication session.

This verification confirms the presence of the intended HTTP controls. It does not establish complete protection against all caching or MIME-sniffing vulnerabilities.

No source code changes were made during this verification.

## Troubleshooting

### HTTP request timeout

During manual testing, several requests sent through Burp Repeater resulted in timeouts.

#### Diagnostic process

1. Verified Docker container health.

```bash
docker compose ps
```

2. Tested API availability independently using curl.

```bash
curl -i --max-time 10 http://127.0.0.1:3000/api/v1/secure/me
```

3. Confirmed that the API returned the expected `401 Unauthorized` response.
4. Inspected the HTTP request structure in Burp Repeater.
5. Identified a warning indicating a missing blank line at the end of the HTTP header block.
6. Corrected the HTTP request framing.
7. Successfully received the expected authenticated `200 OK` response.

#### Root cause

HTTP/1.1 uses a `CRLF CRLF` sequence (`\r\n\r\n`) to delimit the end of the header block.

Without this delimiter, the server may continue waiting for additional request data.

Correcting the request framing resolved the timeout during the final verification attempt.

This issue was unrelated to the identified security configuration weaknesses.

## Key takeaways

- Missing security headers do not automatically demonstrate successful exploitation.
- Security findings must be evaluated according to data sensitivity, context and available evidence.
- Authentication and authorization are separate security mechanisms.
- Public and private resources may require different caching policies.
- Dynamic testing and manual source code review complement each other.
- Security control verification should distinguish observed behavior from theoretical protection.
- Independent diagnostic tools help isolate application, infrastructure and client-side issues.

## Conclusion

This laboratory combined dynamic application security testing, manual source code review, risk assessment, troubleshooting and security control verification.

The investigation identified two HTTP security configuration weaknesses and evaluated their potential impact without overstating the available evidence.

The secure implementation was successfully verified using a different authenticated user, while the intentionally vulnerable environment was preserved for reproducibility.

## References

- [OWASP Top 10 — A05:2021 Security Misconfiguration](https://owasp.org/Top10/2021/A05_2021-Security_Misconfiguration/)
- [OWASP API Security Top 10 — API8:2023 Security Misconfiguration](https://owasp.org/API-Security/editions/2023/en/0xa8-security-misconfiguration/)
- [CWE-525 — Use of Web Browser Cache Containing Sensitive Information](https://cwe.mitre.org/data/definitions/525.html)
- [MDN — Cache-Control](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Cache-Control)
- [MDN — X-Content-Type-Options](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-Content-Type-Options)
- [RFC 9112 — HTTP/1.1](https://www.rfc-editor.org/rfc/rfc9112.html)
- [Project references](../../README.md#references)

---

**Lab status:** Completed

**Testing approach:** Dynamic testing and manual source code review

**Environment:** Authorized local security laboratory
