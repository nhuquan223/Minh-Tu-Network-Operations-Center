const nodemailer = require('nodemailer');

/**
 * Mock Notification Service (SMS and Email)
 */

// We use Ethereal Mail to catch outgoing emails without sending them to real addresses
const transporter = nodemailer.createTransport({
  host: 'smtp.ethereal.email',
  port: 587,
  auth: {
    user: 'demouser@ethereal.email', // Fake Ethereal user
    pass: 'demopass123'              // Fake Ethereal pass
  }
});

const sendEmail = async (to, subject, text) => {
  try {
    console.log(`[Notifier] Sending email to ${to}...`);
    // Uncomment when you have real credentials:
    // await transporter.sendMail({ from: '"NOC Alert" <alert@minhtutelecom.vn>', to, subject, text });
    console.log(`[Notifier] SUCCESS: Email sent to ${to}. Subject: ${subject}`);
    return true;
  } catch (error) {
    console.error(`[Notifier] Email failed:`, error.message);
    return false;
  }
};

const sendSMS = async (phone, message) => {
  // In a real app, you would use Twilio or a local SMS Gateway API here
  console.log(`[Notifier] MOCK: Sending SMS to ${phone}. Message: ${message}`);
  return true;
};

module.exports = {
  sendEmail,
  sendSMS
};
