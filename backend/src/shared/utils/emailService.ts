import nodemailer from 'nodemailer';

// Email configuration from environment variables
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.EMAIL_PORT || '587'),
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Verify transporter configuration
transporter.verify((error, success) => {
  if (error) {
    console.error('❌ Email service configuration error:', error.message);
    console.log('💡 Make sure to set EMAIL_USER and EMAIL_PASS in your .env file');
  } else {
    console.log('✅ Email service is ready to send messages');
  }
});

interface SendPasswordResetEmailParams {
  to: string;
  resetToken: string;
}

/**
 * Send password reset email with a link containing the reset token
 * The link will use a deep link to open the app directly
 */
export const sendPasswordResetEmail = async ({
  to,
  resetToken,
}: SendPasswordResetEmailParams): Promise<void> => {
  // Deep link URL that will open the React Native app
  const appDeepLink = `readit://reset-password?token=${resetToken}`;
  
  // Fallback web URL if deep link doesn't work
  const webFallbackUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`;

  const mailOptions = {
    from: `"Read-it App" <${process.env.EMAIL_USER}>`,
    to,
    subject: 'Reset Your Password - Read-it',
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
            body {
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
              line-height: 1.6;
              color: #333;
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
            }
            .container {
              background-color: #ffffff;
              border-radius: 10px;
              padding: 30px;
              box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            }
            .header {
              text-align: center;
              margin-bottom: 30px;
            }
            .logo {
              font-size: 32px;
              font-weight: bold;
              color: #4A90E2;
              margin-bottom: 10px;
            }
            .content {
              margin-bottom: 30px;
            }
            .button {
              display: inline-block;
              padding: 15px 30px;
              background-color: #4A90E2;
              color: #ffffff !important;
              text-decoration: none;
              border-radius: 5px;
              font-weight: bold;
              text-align: center;
              margin: 20px 0;
            }
            .button:hover {
              background-color: #357ABD;
            }
            .button-container {
              text-align: center;
            }
            .token-box {
              background-color: #f5f5f5;
              border: 1px solid #ddd;
              border-radius: 5px;
              padding: 15px;
              margin: 20px 0;
              word-break: break-all;
              font-family: 'Courier New', monospace;
              font-size: 12px;
            }
            .warning {
              background-color: #fff3cd;
              border-left: 4px solid #ffc107;
              padding: 15px;
              margin: 20px 0;
              border-radius: 4px;
            }
            .footer {
              margin-top: 30px;
              padding-top: 20px;
              border-top: 1px solid #eee;
              font-size: 12px;
              color: #666;
              text-align: center;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <div class="logo">📚 Read-it</div>
              <h2 style="color: #333; margin: 0;">Password Reset Request</h2>
            </div>
            
            <div class="content">
              <p>Hello,</p>
              <p>We received a request to reset your password for your Read-it account.</p>
              
              <p style="margin-top: 30px;"><strong>Your 6-Digit Reset Code:</strong></p>
              <div class="token-box" style="background-color: #F3BD55; border-color: #F3BD55; font-size: 32px; font-weight: bold; color: #000; text-align: center; letter-spacing: 8px; padding: 25px;">
                ${resetToken}
              </div>
              
              <p style="margin-top: 20px;"><strong>How to use this code:</strong></p>
              <p>1. Open the Read-it app on your device</p>
              <p>2. Go to Login → Forgot Password</p>
              <p>3. Click "Already have a reset code?"</p>
              <p>4. Enter the 6-digit code above</p>
              <p>5. Set your new password</p>
              
              <div class="warning">
                <strong>⏰ Important:</strong> This code will expire in <strong>1 hour</strong> for security reasons.
              </div>
              
              <p><strong>Didn't request a password reset?</strong><br>
              If you didn't request this, please ignore this email. Your password will remain unchanged.</p>
            </div>
            
            <div class="footer">
              <p>This is an automated email from Read-it. Please do not reply to this email.</p>
              <p>&copy; ${new Date().getFullYear()} Read-it. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `,
    text: `
Reset Your Password - Read-it

We received a request to reset your password for your Read-it account.

Your 6-Digit Reset Code:

${resetToken}

How to use this code:
1. Open the Read-it app on your device
2. Go to Login → Forgot Password
3. Click "Already have a reset code?"
4. Enter the 6-digit code above
5. Set your new password

IMPORTANT: This code will expire in 1 hour for security reasons.

If you didn't request a password reset, please ignore this email. Your password will remain unchanged.

This is an automated email from Read-it. Please do not reply to this email.

© ${new Date().getFullYear()} Read-it. All rights reserved.
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Password reset email sent successfully to:', to);
    console.log('📧 Message ID:', info.messageId);
  } catch (error) {
    console.error('❌ Failed to send password reset email:', error);
    throw new Error('Failed to send password reset email. Please try again later.');
  }
};

export default {
  sendPasswordResetEmail,
};
