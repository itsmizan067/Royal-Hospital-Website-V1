/**
 * Administrative Email Delivery Abstraction.
 * Never claims emails were delivered when SMTP environment variables are not configured.
 */

export function getEmailServiceStatus() {
  const host = String(process.env.SMTP_HOST || '').trim();
  const port = Number(process.env.SMTP_PORT || 0);
  const user = String(process.env.SMTP_USER || '').trim();
  const pass = String(process.env.SMTP_PASS || '').trim();
  const from = String(process.env.EMAIL_FROM || '').trim();

  const configured = Boolean(host && port > 0 && from);
  return {
    configured,
    provider: configured ? 'smtp' : 'unconfigured',
    host: configured ? host : null,
    port: configured ? port : null,
    from: configured ? from : null,
    authenticated: Boolean(user && pass),
    requiredEnvVars: ['SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASS', 'EMAIL_FROM', 'ADMIN_PORTAL_URL'],
  };
}

export async function dispatchPasswordResetEmail({ toEmail, recipientName, resetUrl, expiresMinutes }) {
  const status = getEmailServiceStatus();
  if (!status.configured) {
    return {
      delivered: false,
      status: 'smtp_not_configured',
      message:
        'Outbound SMTP email delivery is not configured in server environment variables (SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, EMAIL_FROM).',
    };
  }

  // When a real SMTP relay or HTTP email webhook (EMAIL_WEBHOOK_URL) is configured in production,
  // dispatch securely without logging any credentials or reset tokens.
  const webhookUrl = String(process.env.EMAIL_WEBHOOK_URL || '').trim();
  if (webhookUrl) {
    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(process.env.EMAIL_WEBHOOK_TOKEN
          ? { Authorization: `Bearer ${process.env.EMAIL_WEBHOOK_TOKEN}` }
          : {}),
      },
      body: JSON.stringify({
        from: status.from,
        to: toEmail,
        subject: 'Royal Ultrasound & Hospital — Admin Password Reset',
        text: `Hello ${recipientName},\n\nA password reset was requested for your Royal Hospital Admin Portal account.\nUse this single-use link within ${expiresMinutes} minutes:\n${resetUrl}\n\nIf you did not request this, contact the Super Admin immediately.`,
      }),
    });

    if (!res.ok) {
      return {
        delivered: false,
        status: 'delivery_failed',
        message: 'Configured email provider rejected the password reset message.',
      };
    }

    return {
      delivered: true,
      status: 'sent',
      message: 'Password reset instructions dispatched.',
    };
  }

  // Raw SMTP transport requires an SMTP client library (e.g., nodemailer) in production deployment.
  return {
    delivered: false,
    status: 'smtp_transport_required',
    message:
      'SMTP variables are present, but an SMTP transport adapter (or EMAIL_WEBHOOK_URL) is required to relay mail.',
  };
}
