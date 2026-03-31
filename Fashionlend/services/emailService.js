const nodemailer = require('nodemailer');

// Configure email transporter (you'll need to set up your email credentials)
const transporter = nodemailer.createTransport({
  service: 'gmail', // or your preferred email service
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
});

// Send order notification to product owner
const sendOrderNotification = async (owner, order, products) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: owner.email,
      subject: `New Order Received - Order #${order._id.toString().slice(-6)}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">New Order Received!</h2>
          
          <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="color: #007bff; margin-top: 0;">Order Details</h3>
            <p><strong>Order ID:</strong> #${order._id.toString().slice(-6)}</p>
            <p><strong>Order Date:</strong> ${new Date(order.createdAt).toLocaleDateString()}</p>
            <p><strong>Total Amount:</strong> ₹${order.totalAmount}</p>
            <p><strong>Payment Method:</strong> ${order.paymentMethod.toUpperCase()}</p>
            <p><strong>Payment Status:</strong> ${order.paymentStatus}</p>
          </div>

          <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="color: #007bff; margin-top: 0;">Rental Information</h3>
            <p><strong>Start Date:</strong> ${new Date(order.rentalDates.startDate).toLocaleDateString()}</p>
            <p><strong>End Date:</strong> ${new Date(order.rentalDates.endDate).toLocaleDateString()}</p>
          </div>

          <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="color: #007bff; margin-top: 0;">Your Products Ordered</h3>
            ${products.map(product => `
              <div style="border-bottom: 1px solid #dee2e6; padding: 10px 0;">
                <p><strong>${product.productName}</strong></p>
                <p>Quantity: ${product.quantity}</p>
              </div>
            `).join('')}
          </div>

          <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="color: #007bff; margin-top: 0;">Customer Information</h3>
            <p><strong>Name:</strong> ${order.user.firstName} ${order.user.lastName}</p>
            <p><strong>Email:</strong> ${order.user.email}</p>
            <p><strong>Phone:</strong> ${order.user.phoneNumber}</p>
          </div>

          <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="color: #007bff; margin-top: 0;">Shipping Address</h3>
            <p>${order.shippingAddress.street}</p>
            <p>${order.shippingAddress.city}, ${order.shippingAddress.state} ${order.shippingAddress.zipCode}</p>
            <p>${order.shippingAddress.country}</p>
            <p><strong>Phone:</strong> ${order.shippingAddress.phone}</p>
          </div>

          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.FRONTEND_URL}/admin/orders" 
               style="background-color: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px;">
              View Order in Dashboard
            </a>
          </div>

          <div style="background-color: #e9ecef; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 0; font-size: 14px; color: #6c757d;">
              This is an automated notification from Fashion Lend. Please log into your dashboard to manage this order.
            </p>
          </div>
        </div>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent successfully:', info.messageId);
    return true;
  } catch (error) {
    console.error('Error sending email notification:', error);
    return false;
  }
};

// Send SMS notification (placeholder - integrate with SMS service)
const sendSMSNotification = async (phoneNumber, message) => {
  try {
    // Integrate with your preferred SMS service (Twilio, AWS SNS, etc.)
    console.log(`SMS would be sent to ${phoneNumber}: ${message}`);
    return true;
  } catch (error) {
    console.error('Error sending SMS notification:', error);
    return false;
  }
};

module.exports = {
  sendOrderNotification,
  sendSMSNotification
}; 