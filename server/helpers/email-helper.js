import "dotenv/config"; // 1. Modern dotenv import
import nodemailer from "nodemailer"; // 2. Modern nodemailer import

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "parekhtirth143@gmail.com",
    pass: process.env.Email_Password, // Ensure this matches your .env key
  },
});

const sendMail = async (recipientEmail, token) => {
  // resetLink points to your Vite/React frontend
  const resetLink = `http://localhost:5173/reset-password/${token}`;

  const htmlContent = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #eee; padding: 20px;">
            <h2 style="color: #4f63d2; text-align: center;">College ERP Password Reset</h2>
            <p>Hello,</p>
            <p>You requested a password reset for your College ERP account. Click the button below to proceed:</p>
            <div style="text-align: center; margin: 30px 0;">
                <a href="${resetLink}" style="background-color: #4f63d2; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold;">Reset Password</a>
            </div>
            <p style="color: #666; font-size: 12px;">This link will expire in 1 hour. If you did not request this, please ignore this email.</p>
            <hr />
            <p style="text-align: center; font-size: 10px; color: #999;">&copy; ${new Date().getFullYear()} College ERP System</p>
        </div>
    `;

  try {
    await transporter.sendMail({
      from: '"College ERP Support" <parekhtirth143@gmail.com>',
      to: recipientEmail,
      subject: "Password Reset Request - College ERP",
      html: htmlContent,
    });
    return { status: true, message: "Mail sent successfully" };
  } catch (err) {
    console.error("Email error:", err);
    return { status: false, message: "Failed to send mail" };
  }
};

// 3. MUST be export default so your controller can find it
export default sendMail;
