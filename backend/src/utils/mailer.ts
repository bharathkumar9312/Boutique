import nodemailer from 'nodemailer';

export async function sendPasswordResetEmail(params: {
  smtpUser: string;
  smtpAppPassword: string;
  toEmail: string;
  brandName: string;
  resetUrl: string;
}) {
  const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: {
      user: params.smtpUser,
      pass: params.smtpAppPassword,
    },
  });

  await transporter.sendMail({
    from: `"${params.brandName}" <${params.smtpUser}>`,
    to: params.toEmail,
    subject: `Reset your ${params.brandName} password`,
    html: `
      <div style="font-family: Georgia, serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #E7E0D6; background: #FAF8F5; color: #1C1917;">
        <h2 style="margin-top: 0; font-weight: 500;">Password Reset Request</h2>
        <p style="font-family: sans-serif; font-size: 14px; line-height: 1.6; color: #292524;">
          We received a request to reset the password for your ${params.brandName} account.
          Click the button below to choose a new password. This link expires in 30 minutes.
        </p>
        <p style="margin: 24px 0;">
          <a href="${params.resetUrl}" style="display: inline-block; background: #1C1917; color: #FAF8F5; text-decoration: none; padding: 12px 24px; font-family: sans-serif; font-size: 13px; letter-spacing: 1px; text-transform: uppercase;">
            Reset Password
          </a>
        </p>
        <p style="font-family: sans-serif; font-size: 12px; color: #78716C;">
          If you did not request this, you can safely ignore this email.
        </p>
      </div>
    `,
  });
}
