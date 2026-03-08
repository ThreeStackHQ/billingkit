import { Resend } from "resend";

let _resend: Resend | null = null;
function getResend() {
  if (!_resend) _resend = new Resend(process.env.RESEND_API_KEY!);
  return _resend;
}

export async function sendThresholdAlert(
  workspaceEmail: string,
  meterName: string,
  customerExternalId: string,
  percentUsed: number,
  limit: number,
  upgradeUrl: string
) {
  const isExceeded = percentUsed >= 100;
  const subject = isExceeded
    ? `🚨 Quota Exceeded: ${meterName} for ${customerExternalId}`
    : `⚠️ Quota Warning: ${meterName} at ${percentUsed}% for ${customerExternalId}`;

  const barWidth = Math.min(100, percentUsed);
  const barColor = isExceeded ? "#ef4444" : percentUsed >= 80 ? "#f59e0b" : "#0ea5e9";

  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8" /></head>
<body style="font-family:sans-serif;background:#0f172a;color:#e2e8f0;margin:0;padding:0;">
  <div style="max-width:600px;margin:0 auto;padding:40px 24px;">
    <div style="background:#1e293b;border-radius:12px;padding:32px;border:1px solid #334155;">
      <h1 style="margin:0 0 8px;font-size:20px;color:#f8fafc;">
        ${isExceeded ? "🚨 Quota Exceeded" : "⚠️ Usage Alert"}
      </h1>
      <p style="margin:0 0 24px;color:#94a3b8;font-size:14px;">BillingKit Usage Notification</p>
      
      <div style="background:#0f172a;border-radius:8px;padding:20px;margin-bottom:24px;">
        <p style="margin:0 0 4px;font-size:12px;color:#64748b;text-transform:uppercase;letter-spacing:0.05em;">Meter</p>
        <p style="margin:0 0 16px;font-size:18px;font-weight:600;color:#f8fafc;">${meterName}</p>
        <p style="margin:0 0 4px;font-size:12px;color:#64748b;text-transform:uppercase;letter-spacing:0.05em;">Customer</p>
        <p style="margin:0 0 16px;font-size:16px;color:#e2e8f0;">${customerExternalId}</p>
        <p style="margin:0 0 4px;font-size:12px;color:#64748b;text-transform:uppercase;letter-spacing:0.05em;">Usage</p>
        <p style="margin:0 0 8px;font-size:24px;font-weight:700;color:${barColor};">${percentUsed.toFixed(1)}%</p>
        <div style="background:#334155;border-radius:999px;height:8px;overflow:hidden;">
          <div style="background:${barColor};height:100%;width:${barWidth}%;transition:width 0.3s;"></div>
        </div>
        <p style="margin:8px 0 0;font-size:12px;color:#64748b;">Limit: ${limit.toLocaleString()} events</p>
      </div>

      ${!isExceeded ? "" : `<a href="${upgradeUrl}" style="display:block;background:#0ea5e9;color:#fff;text-decoration:none;text-align:center;padding:12px 24px;border-radius:8px;font-weight:600;margin-bottom:24px;">Upgrade Plan →</a>`}
      
      <p style="margin:0;font-size:12px;color:#475569;">You received this because you have usage alerts enabled in BillingKit.</p>
    </div>
  </div>
</body>
</html>`;

  await getResend().emails.send({
    from: process.env.RESEND_FROM_EMAIL ?? "alerts@billingkit.threestack.io",
    to: workspaceEmail,
    subject,
    html,
  });
}
