import { type Request, type Response } from 'express';
import { OrderStatus } from '@prisma/client';
import { type AuthRequest } from '../middleware/auth.js';
import { prisma } from '../services/db.service.js';

export const createOrder = async (req: Request, res: Response) => {
    const {
        userId,
        items,
        shippingAddress,
        deliveryDate,
        deliverySlot,
        deliveryCharge = 0,
        couponCode
    } = req.body;

    try {
        // 1. Fetch products and validate stock/prices
        const productIds = items.map((item: any) => item.productId);
        const products = await prisma.product.findMany({
            where: { id: { in: productIds } }
        });

        if (products.length !== productIds.length) {
            return res.status(400).json({ error: 'One or more products not found' });
        }

        let calculatedTotal = 0;
        const itemsWithDetails = items.map((item: any) => {
            const product = products.find(p => p.id === item.productId)!;
            if (product.stock < item.quantity) {
                throw new Error(`Insufficient stock for product: ${product.name}`);
            }
            const price = product.discountPrice || product.price;
            calculatedTotal += price * item.quantity;

            return {
                ...item,
                price
            };
        });

        // 2. Coupon Validation (Basic placeholder for now)
        let discountAmount = 0;
        if (couponCode) {
            const coupon = await prisma.coupon.findUnique({
                where: { code: couponCode, isActive: true }
            });
            if (coupon && new Date() <= coupon.expiryDate) {
                if (!coupon.minOrder || calculatedTotal >= coupon.minOrder) {
                    discountAmount = coupon.isPercentage
                        ? (calculatedTotal * coupon.discount) / 100
                        : coupon.discount;
                }
            }
        }

        const finalAmount = calculatedTotal - discountAmount + deliveryCharge;
        const orderNumber = `IFY-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

        // 3. Execute Transaction: Create Order + Update Stocks
        const order = await prisma.$transaction(async (tx) => {
            // Update Stocks
            for (const item of itemsWithDetails) {
                await tx.product.update({
                    where: { id: item.productId },
                    data: { stock: { decrement: item.quantity } }
                });
            }

            // Create Order
            return await tx.order.create({
                data: {
                    orderNumber,
                    userId: userId || null,
                    totalAmount: calculatedTotal,
                    discountAmount,
                    deliveryCharge,
                    finalAmount,
                    deliveryDate: new Date(deliveryDate),
                    deliverySlot,
                    shippingAddress: {
                        create: shippingAddress
                    },
                    items: {
                        create: itemsWithDetails.map((item: any) => ({
                            productId: item.productId,
                            quantity: item.quantity,
                            price: item.price,
                            customization: item.customization || null
                        }))
                    },
                    cancellationTimer: new Date(Date.now() + 2 * 60 * 60 * 1000)
                },
                include: { items: true, shippingAddress: true }
            });
        });

        res.status(201).json(order);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
};

export const getOrderById = async (req: Request, res: Response) => {
    const { id } = req.params as { id: string };
    try {
        const order = await prisma.order.findUnique({
            where: { id },
            include: { items: { include: { product: true } }, shippingAddress: true }
        });
        if (!order) return res.status(404).json({ error: 'Order not found' });
        res.json(order);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};

export const getMyOrders = async (req: AuthRequest, res: Response) => {
    if (!req.user) return res.status(401).json({ error: 'Not authenticated' });
    try {
        const orders = await prisma.order.findMany({
            where: { userId: req.user.id },
            orderBy: { createdAt: 'desc' }
        });
        res.json(orders);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};

export const updateOrderStatus = async (req: Request, res: Response) => {
    const { id } = req.params as { id: string };
    const { status } = req.body;
    try {
        const order = await prisma.order.update({
            where: { id },
            data: { status }
        });
        res.json(order);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};

export const validateCart = async (req: Request, res: Response) => {
    const { items, couponCode } = req.body;

    try {
        const productIds = items.map((item: any) => item.productId);
        const products = await prisma.product.findMany({
            where: { id: { in: productIds } }
        });

        let calculatedTotal = 0;
        const itemsWithDetails = items.map((item: any) => {
            const product = products.find(p => p.id === item.productId);
            if (!product) throw new Error(`Product not found: ${item.productId}`);

            const price = product.discountPrice || product.price;
            calculatedTotal += price * item.quantity;

            return {
                ...item,
                name: product.name,
                price,
                inStock: product.stock >= item.quantity
            };
        });

        let discountAmount = 0;
        let couponValid = false;
        let couponMessage = '';

        if (couponCode) {
            const coupon = await prisma.coupon.findUnique({
                where: { code: couponCode, isActive: true }
            });

            if (!coupon) {
                couponMessage = 'Invalid coupon code';
            } else if (new Date() > coupon.expiryDate) {
                couponMessage = 'Coupon has expired';
            } else if (coupon.minOrder && calculatedTotal < coupon.minOrder) {
                couponMessage = `Minimum order for this coupon is ₹${coupon.minOrder}`;
            } else {
                couponValid = true;
                discountAmount = coupon.isPercentage
                    ? (calculatedTotal * coupon.discount) / 100
                    : coupon.discount;
                couponMessage = 'Coupon applied successfully';
            }
        }

        const deliveryCharge = calculatedTotal > 1000 ? 0 : 50; // Free delivery over ₹1000
        const finalAmount = calculatedTotal - discountAmount + deliveryCharge;

        res.json({
            items: itemsWithDetails,
            subtotal: calculatedTotal,
            discountAmount,
            deliveryCharge,
            finalAmount,
            coupon: {
                valid: couponValid,
                message: couponMessage,
                code: couponCode
            }
        });
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
};
