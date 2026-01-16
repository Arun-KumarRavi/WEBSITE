import { type Request, type Response } from 'express';
import { PaymentStatus } from '@prisma/client';
import { prisma } from '../services/db.service.js';

export const getDashboardStats = async (req: Request, res: Response) => {
    try {
        const [
            totalRevenue,
            totalOrders,
            totalCustomers,
            totalProducts,
            recentOrders,
            categoryStats
        ] = await Promise.all([
            // Total Revenue from successful payments
            prisma.order.aggregate({
                _sum: { finalAmount: true },
                where: { paymentStatus: PaymentStatus.SUCCESS }
            }),
            // Total Orders Count
            prisma.order.count(),
            // Total Customers
            prisma.user.count({ where: { role: 'CUSTOMER' } }),
            // Total Products
            prisma.product.count(),
            // Recent Orders (Top 5)
            prisma.order.findMany({
                take: 5,
                orderBy: { createdAt: 'desc' },
                include: {
                    user: { select: { name: true, email: true } }
                }
            }),
            // Products by Category
            prisma.category.findMany({
                select: {
                    name: true,
                    _count: { select: { products: true } }
                }
            })
        ]);

        res.json({
            stats: {
                revenue: totalRevenue._sum.finalAmount || 0,
                orders: totalOrders,
                customers: totalCustomers,
                products: totalProducts
            },
            recentOrders,
            categories: categoryStats.map(c => ({
                name: c.name,
                count: c._count.products
            }))
        });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};

export const getProductionQueue = async (req: Request, res: Response) => {
    try {
        const orders = await prisma.order.findMany({
            where: {
                status: { in: ['CONFIRMED', 'IN_PRODUCTION'] }
            },
            include: {
                items: {
                    include: { product: true }
                },
                shippingAddress: true
            },
            orderBy: { createdAt: 'asc' }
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
export const getPendingCustomizations = async (req: Request, res: Response) => {
    try {
        // This will work once migration is applied
        const items = await prisma.orderItem.findMany({
            where: {
                // @ts-ignore - waiting for migration
                customization: { not: null },
            },
            include: {
                order: { select: { orderNumber: true } },
                product: { select: { name: true } }
            }
        });
        res.json(items);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};

export const updateCustomizationStatus = async (req: Request, res: Response) => {
    const { id } = req.params as { id: string };
    const { status, adminNote } = req.body;
    try {
        const item = await prisma.orderItem.update({
            where: { id },
            data: {
                // @ts-ignore - waiting for migration
                adminNote
            }
        });
        res.json(item);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};
