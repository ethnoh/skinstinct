# Administrator appointment rescheduling

Pending and confirmed bookings show **Mainīt laiku** in the shared booking list, including calendar and overview views. The owner chooses a new date and a free start time within the existing 90-day booking horizon. Administrator scheduling can override public opening hours, blocks and closed days; it still enforces the current inter-appointment buffer, existing appointments and the end of the day.

The original booking ID, customer ownership/code, client contact details, service title, reserved duration, status and agreed quote are retained. The API updates only date/start/end inside an immediate SQLite transaction. Preview excludes the current booking; availability is checked again on save. Expected original date/start reject a stale form, and concurrent moves cannot claim the same slot. A no-op save leaves legacy shorter buffers untouched.

`GET /api/admin/availability?date=YYYY-MM-DD&booking=UUID` uses the appointment's stored duration, including when its catalogue service has since changed or become inactive. `POST /api/admin/booking/reschedule` requires an administrator session, matching Origin, and `{id,date,time,expectedDate,expectedStartMin}`. Cancelled or completed bookings cannot be moved through this operation.

Queued, unsent reminders are moved to 24 hours before the new visit, or cancelled when the visit is closer. A previously skipped, never-attempted reminder may be queued when a visit moves farther into the future. Accepted/ambiguous/sent reminders are not blindly repeated, and an in-flight notification temporarily blocks a move. No new confirmation is sent by this operation. Existing WhatsApp enablement/approval gates remain in force.

Verification uses an isolated server/database and synthetic bookings. Coverage includes authentication/Origin, self-exclusion, outside-hours moves, retained duration/quote after catalogue changes, overlap/buffer/end-of-day rejection, stale forms, in-flight notifications and racing moves.
