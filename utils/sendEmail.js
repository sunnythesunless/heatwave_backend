const nodemailer = require('nodemailer');
const logger = require('./logger');

// Create transporter once and reuse it for better performance
let transporter = null;

const createTransporter = () => {
  if (!transporter) {
    // Use SMTP configuration (more reliable than service)
    transporter = nodemailer.createTransporter({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: process.env.SMTP_PORT || 587,
      secure: false, // true for 465, false for other ports
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
      // Connection pool for better performance
      pool: true,
      maxConnections: 5,
      maxMessages: 100,
      // Connection timeout
      connectionTimeout: 60000,
      greetingTimeout: 30000,
      socketTimeout: 60000,
    });

    // Verify connection on startup
    transporter.verify((error, success) => {
      if (error) {
        logger.error('📧 SMTP connection failed:', error.message);
      } else {
        logger.info('📧 SMTP server is ready to send emails');
      }
    });
  }
  return transporter;
};

const sendEmail = async ({ to, subject, text, html }) => {
  // Input validation
  if (!to || !subject) {
    throw new Error('Email recipient and subject are required');
  }

  if (!text && !html) {
    throw new Error('Email must have either text or html content');
  }

  try {
    const emailTransporter = createTransporter();
    
    const mailOptions = {
      from: `"${process.env.APP_NAME || 'Heatwave API'}" <${process.env.SMTP_USER}>`,
      to: Array.isArray(to) ? to.join(', ') : to,
      subject,
      text,
      html,
      // Optional: Add reply-to
      replyTo: process.env.SMTP_USER,
    };

    const result = await emailTransporter.sendMail(mailOptions);
    
    logger.info(`📧 Email sent successfully to ${to}: ${subject} (ID: ${result.messageId})`);
    return {
      success: true,
      messageId: result.messageId,
      response: result.response,
    };
  } catch (error) {
    logger.error('📧 Email sending failed:', {
      to,
      subject,
      error: error.message,
      stack: error.stack,
    });
    throw new Error(`Failed to send email: ${error.message}`);
  }
};

// Utility to send multiple emails with rate limiting
const sendBulkEmails = async (emails, delay = 1000) => {
  const results = [];
  
  for (let i = 0; i < emails.length; i++) {
    try {
      const result = await sendEmail(emails[i]);
      results.push({ index: i, success: true, result });
      
      // Add delay between emails to avoid rate limits
      if (i < emails.length - 1) {
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    } catch (error) {
      results.push({ index: i, success: false, error: error.message });
    }
  }
  
  return results;
};

// Close transporter when app shuts down
const closeTransporter = () => {
  if (transporter) {
    transporter.close();
    transporter = null;
    logger.info('📧 Email transporter closed');
  }
};

module.exports = {
  sendEmail,
  sendBulkEmails,
  closeTransporter,
};
