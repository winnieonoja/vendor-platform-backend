import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_APP_PASSWORD,
  },
});

export const sendEmail = async (to, subject, html) => {
  return await transporter.sendMail({
    from: `"Social Commerce Platform" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    html,
  });
};