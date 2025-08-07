import nodemailer from 'nodemailer';
import { SMTP_SERVICE, EMAIL_USER, EMAIL_PASS, EMAIL_FROM, TEAM_EMAIL, NODE_ENV } from '../../config/env';
import { QuoteRequest } from '../../types';

interface EmailConfig {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

const createTransporter = () => {
  return nodemailer.createTransport({
    service: SMTP_SERVICE,
    auth: {
      user: EMAIL_USER,
      pass: EMAIL_PASS,
    },
  });
};

const sendEmail = async (config: EmailConfig): Promise<void> => {
  try {
    if (!SMTP_SERVICE || !EMAIL_USER || !EMAIL_PASS) {
      console.warn('Email configuration missing. Skipping email send.');
      if (NODE_ENV === 'development') {
        console.log('Would send email:', config);
      }
      return;
    }

    const transporter = createTransporter();
    
    await transporter.sendMail({
      from: EMAIL_FROM,
      to: config.to,
      subject: config.subject,
      html: config.html,
      text: config.text,
    });

    console.log(`Email sent successfully to: ${config.to}`);
  } catch (error) {
    console.error('Failed to send email:', error);
    throw error;
  }
};

export const sendTeamNotification = async (quoteRequest: QuoteRequest): Promise<void> => {
  if (!TEAM_EMAIL) {
    console.warn('Team email not configured. Skipping team notification.');
    return;
  }

  const subject = `New Quote Request - ${quoteRequest.equipmentType}`;
  
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333; border-bottom: 2px solid #007bff; padding-bottom: 10px;">
        New Quote Request Received
      </h2>
      
      <div style="background-color: #f8f9fa; padding: 20px; border-radius: 5px; margin: 20px 0;">
        <h3 style="color: #007bff; margin-top: 0;">Customer Information</h3>
        <p><strong>Name:</strong> ${quoteRequest.fullName}</p>
        <p><strong>Email:</strong> ${quoteRequest.email}</p>
        <p><strong>Phone:</strong> ${quoteRequest.phone}</p>
        ${quoteRequest.companyName ? `<p><strong>Company:</strong> ${quoteRequest.companyName}</p>` : ''}
      </div>

      <div style="background-color: #f8f9fa; padding: 20px; border-radius: 5px; margin: 20px 0;">
        <h3 style="color: #007bff; margin-top: 0;">Equipment Details</h3>
        <p><strong>Equipment Type:</strong> ${quoteRequest.equipmentType}</p>
        ${quoteRequest.machineryWeight ? `<p><strong>Weight:</strong> ${quoteRequest.machineryWeight} kg</p>` : ''}
        ${quoteRequest.machineryDimensions ? `
          <p><strong>Dimensions:</strong> ${quoteRequest.machineryDimensions.length} x ${quoteRequest.machineryDimensions.width} x ${quoteRequest.machineryDimensions.height} meters</p>
        ` : ''}
      </div>

      <div style="background-color: #f8f9fa; padding: 20px; border-radius: 5px; margin: 20px 0;">
        <h3 style="color: #007bff; margin-top: 0;">Move Details</h3>
        <p><strong>Pickup Address:</strong> ${quoteRequest.pickupAddress}</p>
        <p><strong>Delivery Address:</strong> ${quoteRequest.deliveryAddress}</p>
        ${quoteRequest.preferredDate ? `<p><strong>Preferred Date:</strong> ${new Date(quoteRequest.preferredDate).toLocaleDateString()}</p>` : ''}
        <p><strong>Urgency:</strong> <span style="color: ${quoteRequest.urgency === 'high' ? '#dc3545' : quoteRequest.urgency === 'medium' ? '#ffc107' : '#28a745'}; font-weight: bold; text-transform: capitalize;">${quoteRequest.urgency}</span></p>
      </div>

      ${quoteRequest.additionalNotes ? `
        <div style="background-color: #f8f9fa; padding: 20px; border-radius: 5px; margin: 20px 0;">
          <h3 style="color: #007bff; margin-top: 0;">Additional Notes</h3>
          <p>${quoteRequest.additionalNotes}</p>
        </div>
      ` : ''}

      <div style="background-color: #007bff; color: white; padding: 15px; border-radius: 5px; margin: 20px 0;">
        <p style="margin: 0;"><strong>Quote Request ID:</strong> ${quoteRequest.id}</p>
        <p style="margin: 5px 0 0 0;"><strong>Submitted:</strong> ${new Date(quoteRequest.createdAt).toLocaleString()}</p>
      </div>

      <p style="color: #666; font-size: 14px; margin-top: 30px;">
        Please respond to this quote request promptly to maintain customer satisfaction.
      </p>
    </div>
  `;

  const text = `
New Quote Request Received

Customer Information:
- Name: ${quoteRequest.fullName}
- Email: ${quoteRequest.email}
- Phone: ${quoteRequest.phone}
${quoteRequest.companyName ? `- Company: ${quoteRequest.companyName}` : ''}

Equipment Details:
- Equipment Type: ${quoteRequest.equipmentType}
${quoteRequest.machineryWeight ? `- Weight: ${quoteRequest.machineryWeight} kg` : ''}
${quoteRequest.machineryDimensions ? `- Dimensions: ${quoteRequest.machineryDimensions.length} x ${quoteRequest.machineryDimensions.width} x ${quoteRequest.machineryDimensions.height} meters` : ''}

Move Details:
- Pickup Address: ${quoteRequest.pickupAddress}
- Delivery Address: ${quoteRequest.deliveryAddress}
${quoteRequest.preferredDate ? `- Preferred Date: ${new Date(quoteRequest.preferredDate).toLocaleDateString()}` : ''}
- Urgency: ${quoteRequest.urgency}

${quoteRequest.additionalNotes ? `Additional Notes: ${quoteRequest.additionalNotes}` : ''}

Quote Request ID: ${quoteRequest.id}
Submitted: ${new Date(quoteRequest.createdAt).toLocaleString()}
  `;

  await sendEmail({
    to: TEAM_EMAIL,
    subject,
    html,
    text,
  });
};

export const sendCustomerConfirmation = async (quoteRequest: QuoteRequest): Promise<void> => {
  const subject = 'Quote Request Received - Husky Machinery Movers';
  
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background-color: #007bff; color: white; padding: 20px; text-align: center;">
        <h1 style="margin: 0;">Husky Machinery Movers</h1>
        <p style="margin: 10px 0 0 0;">Your Quote Request Has Been Received</p>
      </div>

      <div style="padding: 30px;">
        <p>Dear ${quoteRequest.fullName},</p>
        
        <p>Thank you for your interest in Husky Machinery Movers! We have received your quote request for <strong>${quoteRequest.equipmentType}</strong> moving services.</p>

        <div style="background-color: #f8f9fa; padding: 20px; border-radius: 5px; margin: 20px 0; border-left: 4px solid #007bff;">
          <h3 style="color: #007bff; margin-top: 0;">Your Request Summary</h3>
          <p><strong>Equipment Type:</strong> ${quoteRequest.equipmentType}</p>
          <p><strong>From:</strong> ${quoteRequest.pickupAddress}</p>
          <p><strong>To:</strong> ${quoteRequest.deliveryAddress}</p>
          ${quoteRequest.preferredDate ? `<p><strong>Preferred Date:</strong> ${new Date(quoteRequest.preferredDate).toLocaleDateString()}</p>` : ''}
          <p><strong>Priority Level:</strong> ${quoteRequest.urgency.charAt(0).toUpperCase() + quoteRequest.urgency.slice(1)}</p>
          <p><strong>Request ID:</strong> ${quoteRequest.id}</p>
        </div>

        <h3 style="color: #333;">What happens next?</h3>
        <ol style="color: #666; line-height: 1.6;">
          <li>Our experienced team will review your request within 2-4 business hours</li>
          <li>We'll assess the equipment and logistics requirements</li>
          <li>You'll receive a detailed quote via email or phone call</li>
          <li>Once approved, we'll schedule your machinery move</li>
        </ol>

        <div style="background-color: #d4edda; padding: 15px; border-radius: 5px; margin: 20px 0; border-left: 4px solid #28a745;">
          <p style="margin: 0; color: #155724;">
            <strong>Quick Response Guaranteed:</strong> ${quoteRequest.urgency === 'high' ? 'High priority requests are typically quoted within 2 hours!' : 'We aim to provide quotes within 24 hours for all requests.'}
          </p>
        </div>

        <p>If you have any immediate questions or need to modify your request, please don't hesitate to contact us:</p>
        
        <div style="background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0;">
          <p style="margin: 0;"><strong>Phone:</strong> [Your Phone Number]</p>
          <p style="margin: 5px 0 0 0;"><strong>Email:</strong> [Your Email Address]</p>
        </div>

        <p>Thank you for choosing Husky Machinery Movers for your equipment moving needs.</p>
        
        <p>Best regards,<br>
        <strong>The Husky Machinery Movers Team</strong></p>
      </div>

      <div style="background-color: #6c757d; color: white; padding: 15px; text-align: center; font-size: 12px;">
        <p style="margin: 0;">This is an automated confirmation email. Please do not reply to this message.</p>
      </div>
    </div>
  `;

  const text = `
Dear ${quoteRequest.fullName},

Thank you for your interest in Husky Machinery Movers! We have received your quote request for ${quoteRequest.equipmentType} moving services.

Your Request Summary:
- Equipment Type: ${quoteRequest.equipmentType}
- From: ${quoteRequest.pickupAddress}
- To: ${quoteRequest.deliveryAddress}
${quoteRequest.preferredDate ? `- Preferred Date: ${new Date(quoteRequest.preferredDate).toLocaleDateString()}` : ''}
- Priority Level: ${quoteRequest.urgency.charAt(0).toUpperCase() + quoteRequest.urgency.slice(1)}
- Request ID: ${quoteRequest.id}

What happens next?
1. Our experienced team will review your request within 2-4 business hours
2. We'll assess the equipment and logistics requirements
3. You'll receive a detailed quote via email or phone call
4. Once approved, we'll schedule your machinery move

${quoteRequest.urgency === 'high' ? 'High priority requests are typically quoted within 2 hours!' : 'We aim to provide quotes within 24 hours for all requests.'}

If you have any immediate questions or need to modify your request, please contact us:
Phone: [Your Phone Number]
Email: [Your Email Address]

Thank you for choosing Husky Machinery Movers for your equipment moving needs.

Best regards,
The Husky Machinery Movers Team

This is an automated confirmation email. Please do not reply to this message.
  `;

  await sendEmail({
    to: quoteRequest.email,
    subject,
    html,
    text,
  });
};