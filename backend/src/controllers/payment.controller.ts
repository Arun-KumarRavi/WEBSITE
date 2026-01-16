import { type Request, type Response } from 'express';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import { PaymentStatus, OrderStatus } from '@prisma/client';
import { sendOrderConfirmationEmail, sendWhatsAppNotification } from '../services/notification.service.js';
import { prisma } from '../services/db.service.js';

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_placeholder',
    key_secret: process.env.RAZORPAY_KEY_SECRET || 'secret_placeholder',
});

export const createRazorpayOrder = async (req: Request, res: Response) => {
    const { amount, currency = 'INR', receipt } = req.body;

    try {
        const options = {
            amount: Math.round(amount * 100), // amount in the smallest currency unit (paise)
            currency,
            receipt,
        };

        const order = await razorpay.orders.create(options);
        res.status(201).json(order);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};

export const verifyPayment = async (req: Request, res: Response) => {
    const {
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature,
        orderId
    } = req.body;

    const body = razorpay_order_id + "|" + razorpay_payment_id;

    const expectedSignature = crypto
        .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || 'secret_placeholder')
        .update(body.toString())
        .digest('hex');

    if (expectedSignature === razorpay_signature) {
        try {
            // Update order status and payment status in DB
            const order = await prisma.order.update({
                where: { id: orderId },
                data: {
                    paymentStatus: 'SUCCESS',
                    status: 'CONFIRMED',
                    paymentId: razorpay_payment_id
                },
                include: {
                    user: true,
                    items: { include: { product: true } }
                }
            });

            // Trigger Notifications
            if (order.user?.email) {
                await sendOrderConfirmationEmail(order.user.email, order);
            }
            if (order.user?.phone) {
                await sendWhatsAppNotification(order.user.phone, `Your IFRAMEYOUU order ${order.orderNumber} is confirmed!`);
            }

            res.json({ success: true, message: 'Payment verified successfully and notifications sent' });
        } catch (error: any) {
            res.status(500).json({ error: error.message });
        }
    } else {
        res.status(400).json({ success: false, message: 'Invalid payment signature' });
    }
};

export const handleWebhook = async (req: Request, res: Response) => {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET || 'webhook_secret_placeholder';
    const signature = req.headers['x-razorpay-signature'] as string;

    const expectedSignature = crypto
        .createHmac('sha256', secret)
        .update(JSON.stringify(req.body))
        .digest('hex');

    if (expectedSignature === signature) {
        const event = req.body.event;
        const payload = req.body.payload;

        if (event === 'payment.captured') {
            const paymentId = payload.payment.entity.id;
            const orderId = payload.payment.entity.notes.orderId; // Assuming passed in notes

            // Update DB if not already updated by verifyPayment
            const order = await prisma.order.update({
                where: { id: orderId },
                data: {
                    paymentStatus: 'SUCCESS',
                    status: 'CONFIRMED',
                    paymentId: paymentId
                },
                include: {
                    user: true,
                    items: { include: { product: true } }
                }
            });

            // Trigger Notifications (Idempotent check could be added here, but update is safe)
            if (order.user?.email) {
                await sendOrderConfirmationEmail(order.user.email, order);
            }
            if (order.user?.phone) {
                await sendWhatsAppNotification(order.user.phone, `Your IFRAMEYOUU order ${order.orderNumber} is confirmed!`);
            }
        }
        res.status(200).send('OK');
    } else {
        res.status(400).send('Invalid signature');
    }
};
