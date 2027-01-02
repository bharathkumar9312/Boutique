import nodemailer from 'nodemailer';

function createGmailTransporter(smtpUser: string, smtpAppPassword: string) {
  return nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
    auth: {
      user: smtpUser.trim(),
      pass: smtpAppPassword.replace(/\s+/g, ''),
    },
  });
}

async function deliverEmail(params: {
  smtpUser: string;
  smtpAppPassword: string;
  toEmail: string;
  brandName: string;
  subject: string;
  html: string;
}) {
  const credential = params.smtpAppPassword.trim();
  if (credential.startsWith('https://script.google.com/')) {
    const res = await fetch(credential, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        to: params.toEmail,
        subject: params.subject,
        html: params.html,
        brandName: params.brandName,
      }),
      redirect: 'follow',
      signal: AbortSignal.timeout(25000),
    });

    if (!res.ok) {
      throw new Error(`Google Apps Script returned HTTP ${res.status}`);
    }

    const text = await res.text();
    try {
      const json = JSON.parse(text) as { ok?: boolean; error?: string };
      if (json.ok === false) {
        throw new Error(json.error || 'Google Apps Script failed to send email');
      }
    } catch (err) {
      if (err instanceof SyntaxError) {
        return;
      }
      throw err;
    }
    return;
  }

  const transporter = createGmailTransporter(params.smtpUser, credential);
  await transporter.sendMail({
    from: `"${params.brandName}" <${params.smtpUser.trim()}>`,
    to: params.toEmail,
    subject: params.subject,
    html: params.html,
  });
}

function formatInr(amount: number | string): string {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  if (Number.isNaN(num)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

export async function sendPasswordResetEmail(params: {
  smtpUser: string;
  smtpAppPassword: string;
  toEmail: string;
  brandName: string;
  logoUrl?: string | null;
  resetUrl: string;
}) {
  const logoBlock = params.logoUrl
    ? `<img src="${params.logoUrl}" alt="${params.brandName}" style="width: 56px; height: 56px; border-radius: 50%; object-fit: cover; margin-bottom: 10px;" />`
    : '';

  await deliverEmail({
    smtpUser: params.smtpUser,
    smtpAppPassword: params.smtpAppPassword,
    toEmail: params.toEmail,
    brandName: params.brandName,
    subject: `Reset your ${params.brandName} password`,
    html: `
      <div style="font-family: Georgia, serif; max-width: 540px; margin: 0 auto; padding: 28px; border: 1px solid #E7E0D6; background: #FAF8F5; color: #1C1917;">
        <div style="text-align: center; border-bottom: 1px solid #E7E0D6; padding-bottom: 16px; margin-bottom: 20px;">
          ${logoBlock}
          <h2 style="margin: 0; font-size: 22px; font-weight: 500; color: #1C1917;">${params.brandName}</h2>
        </div>
        <h3 style="margin-top: 0; font-size: 18px; font-weight: 500;">Reset Your Password</h3>
        <p style="font-family: sans-serif; font-size: 14px; line-height: 1.6; color: #292524;">
          We received a request to reset the password for your ${params.brandName} account.
          Click the button below to choose a new password. This link expires in 30 minutes.
        </p>
        <p style="margin: 26px 0; text-align: center;">
          <a href="${params.resetUrl}" style="display: inline-block; background: #1C1917; color: #FAF8F5; text-decoration: none; padding: 13px 28px; border-radius: 8px; font-family: sans-serif; font-size: 12px; letter-spacing: 1.5px; text-transform: uppercase;">
            Reset Password
          </a>
        </p>
        <p style="font-family: sans-serif; font-size: 12px; color: #78716C; word-break: break-all;">
          Or copy this link into your browser:<br />
          <a href="${params.resetUrl}" style="color: #9A7B4F;">${params.resetUrl}</a>
        </p>
        <p style="font-family: sans-serif; font-size: 12px; color: #78716C; margin-top: 18px;">
          If you did not request this, you can safely ignore this email.
        </p>
      </div>
    `,
  });
}

export async function sendTestEmail(params: {
  smtpUser: string;
  smtpAppPassword: string;
  toEmail: string;
  brandName: string;
}) {
  await deliverEmail({
    smtpUser: params.smtpUser,
    smtpAppPassword: params.smtpAppPassword,
    toEmail: params.toEmail,
    brandName: params.brandName,
    subject: `${params.brandName} — Email Test Successful`,
    html: `
      <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #E7E0D6; background: #FAF8F5; color: #1C1917;">
        <h2 style="font-family: Georgia, serif; margin-top: 0;">Email Setup Verified!</h2>
        <p style="font-size: 14px; line-height: 1.6; color: #292524;">
          Your Gmail SMTP settings for <strong>${params.brandName}</strong> are working properly.
          Password reset emails and order confirmation bills will now be delivered automatically.
        </p>
      </div>
    `,
  });
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function sendContactEnquiryEmail(params: {
  smtpUser: string;
  smtpAppPassword: string;
  toEmail: string;
  brandName: string;
  clientName: string;
  clientPhone: string;
  message?: string;
}) {
  const safeName = escapeHtml(params.clientName);
  const safePhone = escapeHtml(params.clientPhone);
  const safeMsg = params.message?.trim() ? escapeHtml(params.message.trim()) : '';

  await deliverEmail({
    smtpUser: params.smtpUser,
    smtpAppPassword: params.smtpAppPassword,
    toEmail: params.toEmail,
    brandName: params.brandName,
    subject: `New Contact Enquiry from ${safeName} (${safePhone})`,
    html: `
      <div style="font-family: Georgia, serif; max-width: 540px; margin: 0 auto; padding: 24px; border: 1px solid #E7E0D6; background: #FAF8F5; color: #1C1917;">
        <h2 style="margin: 0 0 12px; font-size: 22px; font-weight: 500; color: #1C1917;">
          New Contact Enquiry — ${escapeHtml(params.brandName)}
        </h2>
        <div style="background: #FFFFFF; border: 1px solid #E7E0D6; border-radius: 8px; padding: 16px; font-family: sans-serif; font-size: 14px; line-height: 1.7; color: #292524;">
          <p style="margin: 0 0 8px;"><strong>Client Name:</strong> ${safeName}</p>
          <p style="margin: 0 0 ${safeMsg ? '8px' : '0'};"><strong>Contact Number:</strong> ${safePhone}</p>
          ${safeMsg ? `<p style="margin: 0;"><strong>Message:</strong> ${safeMsg}</p>` : ''}
        </div>
      </div>
    `,
  });
}

export async function sendOrderConfirmationEmail(params: {
  smtpUser: string;
  smtpAppPassword: string;
  toEmail: string;
  customerName: string;
  brandName: string;
  logoUrl?: string | null;
  appUrl: string;
  orderNumber: string;
  trackingCode: string;
  subtotal: number | string;
  deliveryCharge: number | string;
  totalAmount: number | string;
  items: Array<{
    productName: string;
    size: string;
    color: string;
    quantity: number;
    unitPrice: number | string;
    lineTotal: number | string;
  }>;
}) {
  const trackUrl = `${params.appUrl.replace(/\/$/, '')}/track-order?code=${encodeURIComponent(params.trackingCode)}`;
  const siteUrl = params.appUrl.replace(/\/$/, '');
  const deliveryNum = Number(params.deliveryCharge);

  const itemsRows = params.items
    .map(
      (item) => `
      <tr>
        <td style="padding: 10px 8px; border-bottom: 1px solid #E7E0D6; font-family: sans-serif; font-size: 13px; color: #1C1917;">
          <strong>${item.productName}</strong><br />
          <span style="font-size: 11px; color: #78716C;">${item.size} / ${item.color}</span>
        </td>
        <td style="padding: 10px 8px; border-bottom: 1px solid #E7E0D6; font-family: sans-serif; font-size: 13px; text-align: center; color: #292524;">
          ${item.quantity}
        </td>
        <td style="padding: 10px 8px; border-bottom: 1px solid #E7E0D6; font-family: sans-serif; font-size: 13px; text-align: right; color: #292524;">
          ${formatInr(item.unitPrice)}
        </td>
        <td style="padding: 10px 8px; border-bottom: 1px solid #E7E0D6; font-family: sans-serif; font-size: 13px; text-align: right; font-weight: 600; color: #1C1917;">
          ${formatInr(item.lineTotal)}
        </td>
      </tr>
    `
    )
    .join('');

  const logoBlock = params.logoUrl
    ? `<img src="${params.logoUrl}" alt="${params.brandName}" style="width: 64px; height: 64px; border-radius: 50%; object-fit: cover; margin-bottom: 10px;" />`
    : '';

  await deliverEmail({
    smtpUser: params.smtpUser,
    smtpAppPassword: params.smtpAppPassword,
    toEmail: params.toEmail,
    brandName: params.brandName,
    subject: `Order Confirmed (${params.orderNumber}) — Thank you for shopping with ${params.brandName}!`,
    html: `
      <div style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #E7E0D6; background: #FAF8F5; color: #1C1917;">
        <div style="text-align: center; border-bottom: 1px solid #E7E0D6; padding-bottom: 18px;">
          ${logoBlock}
          <h1 style="margin: 0; font-size: 24px; font-weight: 500; color: #1C1917;">${params.brandName}</h1>
          <p style="margin: 6px 0 0; font-family: sans-serif; font-size: 11px; letter-spacing: 2px; text-transform: uppercase; color: #9A7B4F;">
            Order Confirmation &amp; Bill
          </p>
        </div>

        <div style="padding: 18px 0 12px; font-family: sans-serif; font-size: 14px; line-height: 1.6; color: #292524;">
          <p style="margin: 0 0 8px;">Hi <strong>${params.customerName}</strong>,</p>
          <p style="margin: 0;">
            We have received your order! Here is your order summary &amp; bill:
          </p>
        </div>

        <table role="presentation" style="width: 100%; border-collapse: collapse; background: #FFFFFF; border: 1px solid #E7E0D6; margin-bottom: 16px; font-family: sans-serif; font-size: 13px;">
          <tr>
            <td style="padding: 12px 14px; color: #292524;">
              <div style="margin-bottom: 6px;"><strong>Order ID:</strong> ${params.orderNumber}</div>
              <div><strong>Tracking ID:</strong> ${params.trackingCode}</div>
            </td>
          </tr>
        </table>

        <table style="width: 100%; border-collapse: collapse; background: #FFFFFF; border: 1px solid #E7E0D6;">
          <thead>
            <tr style="background: #F3EFE9; font-family: sans-serif; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; color: #78716C;">
              <th style="padding: 10px 10px; text-align: left;">Product</th>
              <th style="padding: 10px 8px; text-align: center;">Qty</th>
              <th style="padding: 10px 8px; text-align: right;">Price</th>
              <th style="padding: 10px 10px; text-align: right;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${itemsRows}
          </tbody>
          <tfoot>
            <tr>
              <td colspan="3" style="padding: 10px 10px 4px; font-family: sans-serif; font-size: 13px; color: #78716C;">
                Subtotal
              </td>
              <td style="padding: 10px 10px 4px; font-family: sans-serif; font-size: 13px; text-align: right; font-weight: 600; color: #1C1917;">
                ${formatInr(params.subtotal)}
              </td>
            </tr>
            <tr>
              <td colspan="3" style="padding: 4px 10px 10px; font-family: sans-serif; font-size: 13px; color: #78716C; border-bottom: 1px solid #E7E0D6;">
                Delivery Charge
              </td>
              <td style="padding: 4px 10px 10px; font-family: sans-serif; font-size: 13px; text-align: right; font-weight: 600; color: #1C1917; border-bottom: 1px solid #E7E0D6;">
                ${deliveryNum === 0 ? 'Free' : formatInr(deliveryNum)}
              </td>
            </tr>
            <tr>
              <td colspan="3" style="padding: 12px 10px; font-family: sans-serif; font-size: 15px; font-weight: 700; color: #1C1917;">
                Final Payable
              </td>
              <td style="padding: 12px 10px; font-family: sans-serif; font-size: 15px; text-align: right; font-weight: 700; color: #1C1917;">
                ${formatInr(params.totalAmount)}
              </td>
            </tr>
          </tfoot>
        </table>

        <div style="text-align: center; margin: 24px 0 14px;">
          <a href="${trackUrl}" style="display: inline-block; background: #1C1917; color: #FAF8F5; text-decoration: none; padding: 12px 22px; border-radius: 8px; font-family: sans-serif; font-size: 12px; letter-spacing: 1.5px; text-transform: uppercase; margin: 4px;">
            Track Your Order
          </a>
          <a href="${siteUrl}" style="display: inline-block; background: #9A7B4F; color: #FAF8F5; text-decoration: none; padding: 12px 22px; border-radius: 8px; font-family: sans-serif; font-size: 12px; letter-spacing: 1.5px; text-transform: uppercase; margin: 4px;">
            Check New Collection
          </a>
        </div>

        <div style="text-align: center; font-family: sans-serif; font-size: 12px; color: #78716C; margin-top: 12px; line-height: 1.8;">
          <p style="margin: 0;">
            Track Order: <a href="${trackUrl}" style="color: #9A7B4F; word-break: break-all;">${trackUrl}</a>
          </p>
          <p style="margin: 4px 0 0;">
            Explore New Collection &amp; Home Page: <a href="${siteUrl}" style="color: #9A7B4F;">${siteUrl}</a>
          </p>
        </div>

        <div style="text-align: center; border-top: 1px solid #E7E0D6; margin-top: 22px; padding-top: 16px;">
          <p style="margin: 0; font-family: Georgia, serif; font-size: 16px; color: #1C1917;">
            Thank you for shopping with ${params.brandName}!
          </p>
        </div>
      </div>
    `,
  });
}
