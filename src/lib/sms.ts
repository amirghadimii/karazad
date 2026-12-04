// SMS delivery for the password-reset flow (Phase 4).
//
// STATUS — STUBBED, NOT A REAL SEND: no SMS provider is wired anywhere in
// this repo. There is no provider SDK, no SMS_* / KAVENEGAR_* / RESEND_*
// env var and no other send-SMS code in the codebase, and no SMS
// credentials exist in wrangler.jsonc or any .env example. Do NOT treat a
// reset code as delivered until a provider is configured below.
//
// WHAT IS NEEDED TO GO LIVE (user / deployer must supply):
//   1. An SMS provider account that can send to Iranian mobiles
//      (e.g. KaveNegar — kavenegar.com — the usual choice for this stack;
//      any HTTP SMS API works, the provider name itself is a choice, not
//      something this repo already has).
//   2. Secrets set on the Cloudflare Worker — never committed to git:
//        wrangler secret put SMS_PROVIDER   # e.g. "kavenegar"
//        wrangler secret put SMS_API_KEY    # provider API key / token
//        wrangler secret put SMS_SENDER     # sender number / line, e.g. "10008663"
//      (Local dev: put the same keys in .dev.vars — gitignored —
//      or leave them unset and use the dev log below.)
//   3. Implement the provider call in the marked TODO inside
//      sendResetCode() below, then verify a real code arrives on a real
//      phone before announcing the flow as working.
//
// Until then: in non-production runtimes the code is written to the server
// log so the flow can be tested end-to-end locally; in production the
// function returns { ok: false, error: "sms_not_configured" } and the
// request route logs the failure — it never pretends a message was sent.

export type SmsSendResult =
  | { ok: true }
  | { ok: false; error: "sms_not_configured" };

export async function sendResetCode(
  mobile: string,
  code: string
): Promise<SmsSendResult> {
  const provider = process.env.SMS_PROVIDER?.trim();

  if (!provider) {
    if (process.env.NODE_ENV !== "production") {
      // Dev-only: the code is visible in the server log so the reset flow
      // can be tested locally without a provider. Never do this in prod.
      console.log(`[dev-only] password reset code for ${mobile}: ${code}`);
      return { ok: true };
    }
    console.error(
      `Password reset SMS NOT sent to ${mobile}: no SMS provider configured. ` +
        `Set SMS_PROVIDER / SMS_API_KEY / SMS_SENDER as Cloudflare secrets ` +
        `and implement the provider call in src/lib/sms.ts.`
    );
    return { ok: false, error: "sms_not_configured" };
  }

  // TODO(provider): implement the real send for the configured SMS_PROVIDER
  // here (HTTP call to the provider with SMS_API_KEY / SMS_SENDER), return
  // { ok: true } on provider success and { ok: false, error:
  // "sms_not_configured" } only if the provider is unknown/unconfigured.
  // Do not log the code in production.
  console.error(
    `Password reset SMS NOT sent to ${mobile}: SMS_PROVIDER="${provider}" ` +
      `is set but no provider implementation exists in src/lib/sms.ts yet.`
  );
  return { ok: false, error: "sms_not_configured" };
}
