import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

// Email Transporter (Placeholder for production SMTP)
const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.ethereal.email',
    port: parseInt(process.env.EMAIL_PORT || '587'),
    auth: {
        user: process.env.EMAIL_USER || 'placeholder@example.com',
        pass: process.env.EMAIL_PASS || 'password_placeholder',
    },
});

export const sendOrderConfirmationEmail = async (email: string, orderDetails: any) => {
    try {
        const info = await transporter.sendMail({
            from: '"IFRAMEYOUU" <support@iframeyouu.com>',
            to: email,
            subject: `Order Confirmed - ${orderDetails.orderNumber}`,
            html: `
                <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #f0f0f0; border-radius: 20px; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.05);">
                    <div style="background: linear-gradient(135deg, #FF0080 0%, #7928CA 100%); padding: 40px; text-align: center;">
                        <h1 style="color: white; margin: 0; font-size: 28px; letter-spacing: 2px;">IFRAMEYOUU</h1>
                        <p style="color: rgba(255,255,255,0.8); margin-top: 10px;">Magic in every frame ✨</p>
                    </div>
                    
                    <div style="padding: 40px; background: white;">
                        <h2 style="color: #1B2559; margin-top: 0;">Thank you for your order! 🎁</h2>
                        <p style="color: #A3AED0; line-height: 1.6;">Hello,</p>
                        <p style="color: #A3AED0; line-height: 1.6;">Your order <strong style="color: #FF0080;">#${orderDetails.orderNumber}</strong> has been confirmed. We've started crafting your personalized gifts with love.</p>
                        
                        <div style="margin: 30px 0; border: 1px solid #F4F7FE; border-radius: 15px; padding: 20px;">
                            <h3 style="color: #1B2559; margin-top: 0; font-size: 16px; border-bottom: 2px solid #F4F7FE; padding-bottom: 15px;">Order Summary</h3>
                            <table style="width: 100%; border-collapse: collapse;">
                                ${orderDetails.items.map((item: any) => `
                                    <tr>
                                        <td style="padding: 10px 0; color: #1B2559; font-weight: 600;">${item.product?.name || 'Item'} x ${item.quantity}</td>
                                        <td style="padding: 10px 0; text-align: right; color: #FF0080; font-weight: 700;">₹${item.price}</td>
                                    </tr>
                                `).join('')}
                                <tr style="border-top: 2px solid #F4F7FE;">
                                    <td style="padding-top: 15px; color: #1B2559; font-weight: 800; font-size: 18px;">Total Paid</td>
                                    <td style="padding-top: 15px; text-align: right; color: #FF0080; font-weight: 800; font-size: 18px;">₹${orderDetails.finalAmount}</td>
                                </tr>
                            </table>
                        </div>

                        <div style="text-align: center; margin-top: 40px;">
                            <a href="https://iframeyouu.com/track-order" style="display: inline-block; background: #FF0080; color: white; padding: 15px 35px; border-radius: 50px; text-decoration: none; font-weight: bold; box-shadow: 0 10px 20px rgba(255,0,128,0.2);">Track Your Gift 🚚</a>
                        </div>
                    </div>

                    <div style="background: #F4F7FE; padding: 20px; text-align: center; color: #A3AED0; font-size: 12px;">
                        <p>© 2026 IFRAMEYOUU. All rights reserved.</p>
                        <p>123 Gift Avenue, Whitefield, Bangalore, India</p>
                    </div>
                </div>
            `,
        });
        console.log('Order confirmation email sent: %s', info.messageId);
        return info;
    } catch (error) {
        console.error('Error sending order confirmation email:', error);
    }
};

export const sendWhatsAppNotification = async (phone: string, message: string) => {
    // Placeholder for WhatsApp Cloud API integration
    // Example: Using Axios to call https://graph.facebook.com/v17.0/{phone-number-id}/messages
    console.log(`[WhatsApp Mock] Sending to ${phone}: ${message}`);
    return { success: true, mock: true };
};
