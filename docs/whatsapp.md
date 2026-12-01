# WhatsApp booking confirmations

Apply `neon/migrations/010_add_booking_whatsapp.sql` to the Neon database used by production before enabling the sender in Vercel.

Register the studio's sender in [WhatsApp Manager](https://business.facebook.com/wa/manage/home/) and submit a **Utility** template with positional variables. Use the name `studio_booking_confirmed` and English (US). The template body must match this parameter order.

```text
Hi {{1}}, your 202One Studio booking for {{2}} is confirmed.

When: {{3}} (EAT)
Booking reference: {{4}}
Payment received: {{5}}
Balance due: {{6}}

Reply here if you need help with your booking.
```

Example values in order are `Alex`, `Private studio space`, `19 December 2026, 14:00–15:00`, `202ONE-12345678-1234-4123-8123-123456789012`, `UGX 10,000`, and `UGX 25,000`.

After approval, add these server-only variables in the production Vercel project and redeploy.

| Variable | Value |
| --- | --- |
| `WHATSAPP_PHONE_NUMBER_ID` | Meta's ID for the sender |
| `WHATSAPP_ACCESS_TOKEN` | Server access token with `whatsapp_business_messaging` permission for the sender |
| `WHATSAPP_BOOKING_TEMPLATE` | `studio_booking_confirmed`, or the name of the approved template using the body above |
| `WHATSAPP_TEMPLATE_LANGUAGE` | Optional language code. Defaults to `en_US`. |
| `WHATSAPP_GRAPH_API_VERSION` | Optional Graph API version. Defaults to `v27.0`. |

Checkout shows the opt-in when the sender is configured and payment mode is live. A confirmation is eligible after a live payment has been verified and the booking is confirmed. The customer must have opted in. Training and event enquiries use their existing enquiry workflow.

To inspect an attempt, query `studio_checkout_payments.whatsapp_state`, `whatsapp_attempted_at`, `whatsapp_message_id`, and `whatsapp_error_code` using the booking ID. `accepted` means Meta accepted the message for processing. Confirm receipt during the sender test. An unknown outcome or interrupted attempt can still have reached Meta. Check the message status in Meta before deciding whether to resend.
