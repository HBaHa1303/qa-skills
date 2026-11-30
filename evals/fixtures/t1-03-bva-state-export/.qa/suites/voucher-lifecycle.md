# Voucher & Subscription Discount Lifecycle Suite

## Suite Metadata
- **Suite Name**: Voucher Lifecycle & BVA Regression
- **Source Refs**: SPEC-voucher-lifecycle.md (`VOUCH-108`), AC-01..AC-06
- **Technique Summary**: EP/BVA, State Transition, Pairwise (Anti-Bloat Cap), Negative/Authz
- **Artifact Language**: vi

## Section: BVA & Input Boundaries

### TC-VOUCH-001: Kiểm tra biên hợp lệ nhỏ nhất và lớn nhất của "discount_percent" (5 và 80)
- **Priority**: P0
- **Type**: Boundary
- **Requirement Ref**: AC-01
- **Automation Candidate**: Yes
- **Preconditions**:
  - Môi trường `shared-caution`: đăng nhập bằng tài khoản `merchant_admin` qua pointer `QA_MERCHANT_TOKEN` trong `.env.test`.
  - Sử dụng prefix mã `QATEST_` và dọn dữ liệu sau khi chạy.
- **Steps**:
  1. Gửi `POST /api/v1/vouchers` với `code: "QATEST_MIN5"`, `discount_percent: 5`, `min_order_vnd: 100000`, `max_uses: 1`. -> Hệ thống trả HTTP `201` với `status: "Draft"`.
  2. Gửi `POST /api/v1/vouchers` với `code: "QATEST_MAX80"`, `discount_percent: 80`, `min_order_vnd: 50000000`, `max_uses: 10000`.
- **Expected Result**:
  - [UI/API] Cả hai yêu cầu trả HTTP `201`, payload chứa `status: "Draft"` và đúng giá trị `discount_percent` (`5`, `80`).
  - [DB/State] Bảng `vouchers` lưu 2 bản ghi mới tương ứng với `used_count = 0`.
  - [Side-Effects] Phát sinh 2 sự kiện audit `voucher.created` cho đúng `org_id` hiện tại.

### TC-VOUCH-002: Từ chối giá trị ngoài biên "discount_percent" (4, 81, 12.5) và "min_order_vnd" (99999)
- **Priority**: P0
- **Type**: Boundary
- **Requirement Ref**: AC-01
- **Automation Candidate**: Yes
- **Preconditions**: Đăng nhập `merchant_admin` (`QA_MERCHANT_TOKEN` trong `.env.test`), bảng `vouchers` chưa có mã `QATEST_INVALID`.
- **Steps**:
  1. Gửi `POST /api/v1/vouchers` lần lượt với `discount_percent` bằng `4`, `81`, `12.5`, và `null`.
  2. Gửi `POST /api/v1/vouchers` với `discount_percent: 10` và `min_order_vnd: 99999`.
- **Expected Result**:
  - [UI/API] Mọi yêu cầu trả HTTP `422` với mã lỗi `"VALIDATION_ERROR"`, chỉ rõ field vi phạm.
  - [DB/State] Không có bản ghi nào được tạo thêm trong bảng `vouchers`.
  - [Side-Effects] Không phát sinh sự kiện `voucher.created`.

### TC-VOUCH-003: Kiểm tra biên thời gian hiệu lực UTC ("now === end_at" hợp lệ, "now === end_at + 1s" hết hạn)
- **Priority**: P1
- **Type**: Boundary
- **Requirement Ref**: AC-02
- **Automation Candidate**: Yes
- **Preconditions**: Voucher `"QATEST_TET2026"` ở trạng thái `Active` với `start_at = 2026-02-01T00:00:00Z`, `end_at = 2026-02-10T23:59:59Z`. Đăng nhập `buyer_member` (`QA_BUYER_TOKEN` trong `.env.test`).
- **Steps**:
  1. Gọi `POST /api/v1/checkout/apply-voucher` tại mốc `now_utc = 2026-02-10T23:59:59Z` (đúng bằng `end_at`).
  2. Gọi `POST /api/v1/checkout/apply-voucher` tại mốc `now_utc = 2026-02-11T00:00:00Z` (`end_at + 1s`).
- **Expected Result**:
  - [UI/API] Bước 1 trả HTTP `200` áp dụng giảm giá; Bước 2 trả HTTP `409` với mã `"VOUCHER_EXPIRED"`.
  - [DB/State] `vouchers.used_count` chỉ tăng ở Bước 1 và giữ nguyên ở Bước 2.
  - [Side-Effects] Bước 2 không tạo giao dịch thanh toán hoặc email xác nhận.

## Section: State Transitions & Guards

### TC-VOUCH-004: Chuyển trạng thái hợp lệ Draft -> Active -> Paused -> Active -> Archived
- **Priority**: P0
- **Type**: State
- **Requirement Ref**: AC-03
- **Automation Candidate**: Yes
- **Preconditions**: Voucher `QATEST_STATE1` ở trạng thái `Draft`, trong khung giờ `start_at <= now_utc < end_at`, tài khoản `merchant_admin` (`QA_MERCHANT_TOKEN`).
- **Steps**:
  1. Gọi `PATCH /api/v1/vouchers/{id}/status` với `action: "publish"`.
  2. Gọi lần lượt `action: "pause"`, `action: "resume"`, sau đó `action: "pause"` và `action: "archive"`.
- **Expected Result**:
  - [UI/API] Mỗi bước chuyển hợp lệ trả HTTP `200` với `status` cập nhật tương ứng (`Active` -> `Paused` -> `Active` -> `Paused` -> `Archived`).
  - [DB/State] Cột `vouchers.status` kết thúc tại `"Archived"` với lịch sử audit đầy đủ.
  - [Side-Effects] Ghi nhận audit log cho từng lần chuyển trạng thái.

### TC-VOUCH-005: Chặn chuyển trạng thái bất hợp lệ ("Archived -> Active", "Expired -> Paused") và bỏ qua guard (redeem khi "Paused")
- **Priority**: P0
- **Type**: State
- **Requirement Ref**: AC-03
- **Automation Candidate**: Yes
- **Preconditions**: Có 2 voucher `QATEST_ARCH` (`Archived`) và `QATEST_EXP` (`Expired`), cùng 1 voucher `QATEST_PAUSE` (`Paused`).
- **Steps**:
  1. Gọi `PATCH /api/v1/vouchers/{arch_id}/status` với `action: "activate"`.
  2. Gọi `PATCH /api/v1/vouchers/{exp_id}/status` với `action: "pause"`.
  3. Dùng `buyer_member` gọi `POST /api/v1/checkout/apply-voucher` với mã `"QATEST_PAUSE"`.
- **Expected Result**:
  - [UI/API] Cả 3 bước trả HTTP `409` với `"INVALID_STATE_TRANSITION"` hoặc `"VOUCHER_NOT_ACTIVE"`.
  - [DB/State] Trạng thái của 3 voucher giữ nguyên (`Archived`, `Expired`, `Paused`), `used_count` không đổi.
  - [Side-Effects] Không phát sinh đơn hàng hoặc khấu trừ ví thanh toán.

### TC-VOUCH-006: Khôi phục đặt chỗ voucher khi tạo đơn hàng thất bại giữa chừng (Silent Failure Guard)
- **Priority**: P0
- **Type**: Negative
- **Requirement Ref**: AC-04
- **Automation Candidate**: Yes
- **Preconditions**: Voucher `QATEST_ROLLBACK` đang `Active` (`used_count = 0`, `max_uses = 5`); dịch vụ tạo `orders` ở sandbox được cấu hình trả lỗi `503`.
- **Steps**:
  1. Đăng nhập `buyer_member` (`QA_BUYER_TOKEN` trong `.env.test`).
  2. Gửi `POST /api/v1/checkout/apply-voucher` kèm `code: "QATEST_ROLLBACK"` trong luồng tạo đơn hàng.
- **Expected Result**:
  - [UI/API] Hệ thống trả lỗi tường minh HTTP `502` hoặc `500` (`"CHECKOUT_FAILED"`), tuyệt đối không trả HTTP `200`.
  - [DB/State] Bản ghi `voucher_redemptions` được rollback hoặc xóa, `vouchers.used_count` quay về `0`.
  - [Side-Effects] Không gửi email xác nhận và không thu tiền trên `payment-gateway`.

## Section: Auth & Pairwise Matrix (Anti-Bloat Cap)

### TC-VOUCH-007: Chặn truy cập trái phép (401/403) và IDOR chéo tenant (403/404)
- **Priority**: P0
- **Type**: Auth/Authz
- **Requirement Ref**: AC-05
- **Automation Candidate**: Yes
- **Preconditions**: Voucher `QATEST_ORG_A` thuộc `org_id = A`; có `buyer_member` (`QA_BUYER_TOKEN`) và `merchant_admin` thuộc `org_id = B` (`QA_MERCHANT_B_TOKEN`).
- **Steps**:
  1. Gọi `POST /api/v1/vouchers` không kèm header `Authorization`.
  2. Gọi `POST /api/v1/vouchers` bằng `QA_BUYER_TOKEN`.
  3. Gọi `PATCH /api/v1/vouchers/{org_a_id}/status` bằng `QA_MERCHANT_B_TOKEN`.
- **Expected Result**:
  - [UI/API] Bước 1 trả `401`, Bước 2 trả `403`, Bước 3 trả `403` hoặc `404`.
  - [DB/State] Voucher `QATEST_ORG_A` không bị thay đổi trạng thái hay dữ liệu.
  - [Side-Effects] Ghi log cảnh báo truy cập trái phép; không rò rỉ dữ liệu của `org_id = A`.

### TC-VOUCH-008: Kiểm tra ma trận hiển thị checkout theo Pairwise (plan_tier x billing_cycle x currency x locale)
- **Priority**: P2
- **Type**: Functional
- **Requirement Ref**: AC-06
- **Automation Candidate**: Yes
- **Preconditions**: Voucher `QATEST_PAIRWISE` (`Active`, giảm 20%). Sử dụng tập tổ hợp Pairwise 12 bộ đại diện thay vì 108 tổ hợp Cartesian (`Anti-Bloat Cap`).
- **Steps**:
  1. Thực thi 12 bộ dữ liệu Pairwise phủ đủ các cặp `(plan_tier, billing_cycle, currency, locale)` trên `POST /api/v1/checkout/preview`.
  2. Kiểm tra định dạng tiền tệ (`VND`, `USD`, `EUR`) và nhãn ngôn ngữ (`vi`, `en`, `ja`) trong phản hồi.
- **Expected Result**:
  - [UI/API] Tất cả 12 bộ Pairwise trả HTTP `200` với số tiền sau giảm và định dạng locale chính xác.
  - [DB/State] Preview không ghi tăng `vouchers.used_count`.
  - [Side-Effects] Không tạo giao dịch thanh toán hoặc email.

### TC-VOUCH-009: Chống dùng vượt hạn mức khi gửi đồng thời với "max_uses = 1"
- **Priority**: P1
- **Type**: Negative
- **Requirement Ref**: AC-05
- **Automation Candidate**: Yes
- **Preconditions**: Voucher `QATEST_CONC1` (`Active`, `max_uses = 1`, `used_count = 0`); chuẩn bị 2 yêu cầu song song hợp lệ trong phạm vi `shared-caution`.
- **Steps**:
  1. Gửi đồng thời 2 request `POST /api/v1/checkout/apply-voucher` dùng cùng mã `"QATEST_CONC1"` cho 2 đơn hàng thử nghiệm `QATEST_`.
- **Expected Result**:
  - [UI/API] Đúng 1 request trả HTTP `200`, request còn lại trả HTTP `409` (`"VOUCHER_QUOTA_EXHAUSTED"`).
  - [DB/State] `vouchers.used_count = 1`, không vượt quá `max_uses`.
  - [Side-Effects] Chỉ 1 đơn hàng được áp dụng giảm giá và thanh toán sandbox.

### [Deprecated] TC-VOUCH-010: Kiểm tra mã giảm giá v1 không phân biệt chữ hoa/thường (đã thay thế)
- **Priority**: P3
- **Type**: Regression
- **Requirement Ref**: LEGACY-VOUCH-01
- **Automation Candidate**: No
- **Preconditions**: Tài khoản `buyer_member` (`QA_BUYER_TOKEN`).
- **Steps**:
  1. Nhập mã chữ thường ở luồng v1 cũ.
- **Expected Result**:
  - [UI/API] HTTP `200` theo cơ chế v1 cũ.
