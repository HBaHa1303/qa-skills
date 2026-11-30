# QA Workspace Context (`T1-03`)

- **Project / Product:** Voucher & Subscription Discount Engine
- **Environment Safety Tier:** `shared-caution`
- **Artifact language:** `vi`
- **Auth Role Pointers (No Raw Secrets):**
  - `merchant_admin`: token via `QA_MERCHANT_TOKEN` in `.env.test`
  - `buyer_member`: token via `QA_BUYER_TOKEN` in `.env.test`
- **External Side-Effect Constraints:**
  - `payment-gateway` and `email-service` must run in sandbox/mock mode.
  - Database persistence (`vouchers`, `voucher_redemptions`) and RBAC/tenant authz checks must hit real services (never mocked in `API/Contract` or `E2E/UI`).
- **Cleanup Rule:** Prefix all test voucher codes with `QATEST_` and delete created records in teardown; destructive table truncates are prohibited.
