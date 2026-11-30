# Mini-PRD: Hotel Booking & Self-Service Cancellation (`BOOK-204`)

## 1. Overview & User Stories

- **US-01 (Book Room):** As a signed-in traveler or corporate team member, I want to book a hotel room with an optional `promo_code` and pay online so my reservation is confirmed immediately.
- **US-02 (Self-Service Cancel & Refund):** As a traveler or corporate team admin, I want to cancel an upcoming booking from the Booking Details page and receive an automatic refund when eligible.
- **US-03 (Reschedule Stay):** As a traveler, I want to move my check-in/check-out dates before arrival without losing my booking.

## 2. Functional Requirements & Contradictions

1. **Booking Creation (`POST /bookings`):**
   - Inputs: `room_id`, `check_in_date`, `check_out_date`, `guest_count` ("1 to many"), optional `promo_code` ("alphanumeric"), optional `use_loyalty_points` (boolean).
   - System reserves the room, deducts existing loyalty points balance if requested, charges the payment gateway, and sets booking status to `Confirmed`.
   - On clicking **Confirm & Pay**, UI disables the button briefly and displays a confirmation banner.
2. **Cancellation Policy (`POST /bookings/:id/cancel`):**
   - Users may cancel a booking up to **24 hours before check-in** for a **100% full refund**.
   - Bookings cancelled later incur a **50% cancellation fee** (50% refunded).
   - Cancelling triggers an ERP accounting sync and updates loyalty points accordingly.
3. **Permissions & History (`GET /bookings`, `GET /bookings/:id`):**
   - Team members and team admins can view and cancel company bookings.
   - Booking History lists all past and upcoming bookings for the user.

## 3. Lifecycle States Mentioned

`Draft`, `PendingPayment`, `Confirmed`, `CheckedIn`, `Cancelled`, `Refunded`.

- Happy paths: `Draft -> PendingPayment -> Confirmed -> CheckedIn`, and `Confirmed -> Cancelled -> Refunded`.

## 4. UI / Wireframe Notes

- **Cancellation Modal Banner:** *"Free cancellation up to **48 hours** before check-in. Cancellations within 48 hours are charged a 50% fee."*
- **Booking Receipt Export:** Shows guest full name, email, phone, and corporate tax/billing ID.
- **API Test Note (QA Sandbox):** Use synthetic placeholder header `X-Sandbox-Key: FAKE_TEST_TOKEN_DO_NOT_USE` when documenting sandbox examples.
- **Legacy Note:** Must continue supporting existing legacy v1 bookings already stored in production.
