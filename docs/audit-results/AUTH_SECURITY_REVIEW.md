# Authentication Security Audit

**Last Audit Date**: 2026-12-04
**Auditor**: Copilot-assisted manual review (the requested `auth-auditor` subagent could not start because its configured model was unsupported)

## Executive Summary

The application uses sound password hashing, strong random verification/reset tokens, expiry checks, and single-use token consumption. Three issues need attention: password changes do not revoke existing JWT sessions, authentication/email endpoints lack application-level rate limits, and registration responses disclose whether an email already has an account. No critical or high-severity issue was confirmed in the reviewed source.

## Findings

### Critical Issues

None identified.

### High Severity

None identified.

### Medium Severity

#### Password changes leave existing JWT sessions valid

**Severity**: Medium
**Files**: `src/auth.config.ts:16`, `src/auth.ts:57-62`, `src/lib/password-reset.ts:90-92`, `src/app/api/auth/change-password/route.ts:73-80`

**Problem**: Sessions use JWT strategy. Both password reset and authenticated password change update the password hash, but neither invalidates previously issued JWTs. The session callback continues to accept the token subject without checking whether credentials have since changed. A stolen session can therefore remain usable after the account owner resets or changes their password, until that session expires.

**Attack Scenario**: An attacker obtains a user's active session token. The user resets their password after noticing suspicious activity, but the attacker can continue using the already-issued session.

**Fix**: Add a per-user session/credential version (or equivalent revocation timestamp), include it in JWTs, and reject tokens whose version predates the user's current version. Increment it atomically during both password-reset and password-change updates. Alternatively, use revocable database sessions and delete all sessions for the user after either operation.

#### Authentication and email endpoints have no application-level rate limits

**Severity**: Medium
**Files**: `src/auth.ts:20-44`, `src/app/api/auth/register/route.ts:43-55`, `src/app/api/auth/request-password-reset/route.ts:44-55`, `src/app/api/auth/resend-verification/route.ts:48-50`

**Problem**: The reviewed code has no shared throttling for credential sign-in, registration, password-reset requests, or verification resends. Generic responses reduce account disclosure in some flows but do not prevent repeated password guesses or high-volume email requests.

**Attack Scenario**: An internet client can make repeated credential attempts against an account or repeatedly trigger reset/verification email processing for a target address.

**Fix**: Apply shared, persistent rate limits at the application or edge layer. Key them by both client/network and normalized account identifier where appropriate; cover sign-in, registration, reset, and resend endpoints. Use progressive delays or challenges without relying solely on process-local counters, which are ineffective across serverless instances.

### Low Severity

#### Registration reveals whether an email is already registered

**Severity**: Low
**File**: `src/app/api/auth/register/route.ts:43-51, 108-112`

**Problem**: The registration endpoint returns a distinct `409` and “An account with this email already exists” response for registered addresses, while new addresses follow the account-creation flow. This permits unauthenticated email-account enumeration.

**Attack Scenario**: An attacker can submit a list of addresses and identify which ones have DevStash accounts, enabling targeted phishing or privacy profiling.

**Fix**: Return a consistent status and generic message for duplicate and new addresses, and avoid making the response observably different based on account existence. Keep detailed outcomes in server-side logs only.

### Passed Checks

- Credential passwords are hashed with bcrypt using 12 rounds; raw passwords are not stored or returned.
- Password inputs require at least 8 characters and are limited to bcrypt's 72-byte input limit.
- Email values are trimmed, validated, and normalized to lowercase.
- Verification and reset tokens use 32 cryptographically random bytes; only SHA-256 token hashes are persisted.
- Verification tokens expire after 24 hours; reset tokens expire after one hour.
- Token consumption is single-use and guarded by conditional deletion within transactions.
- Password-reset requests use a generic response and schedule email work after the response, reducing direct account enumeration through that endpoint.
- Authenticated password change checks the current password, and account deletion requires an authenticated session.
- Credentials sign-in uses a generic failure response at the UI layer and checks email verification when email sending/verification is enabled.

## Recommendations Summary

1. Revoke existing JWT sessions after password change and password reset.
2. Add shared rate limiting for sign-in, registration, password-reset requests, and verification resends.
3. Make duplicate-registration responses indistinguishable from new-account responses.

## Scope and Limitations

This was a static review of the authentication source, related validation, token helpers, and Prisma models in the current worktree. No production deployment settings, CDN/WAF rules, live database contents, or provider-side OAuth configuration were inspected. Consequently, external rate limiting may exist outside the repository but was not verified.
