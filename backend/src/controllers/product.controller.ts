import { type Request, type Response } from 'express';
import { prisma } from '../services/db.service.js';

export const getAllProducts = async (req: Request, res: Response) => {
    const { category, search, sort, includeInactive } = req.query;

    try {
        const where: any = {};

        if (includeInactive !== 'true') {
            where.isActive = true;
        }

        if (category) {
            where.categoryId = category;
        }

        if (search) {
            where.OR = [
                { name: { contains: search as string, mode: 'insensitive' } },
                { description: { contains: search as string, mode: 'insensitive' } }
            ];
        }

        let orderBy: any = { createdAt: 'desc' };
        if (sort === 'price_asc') orderBy = { price: 'asc' };
        if (sort === 'price_desc') orderBy = { price: 'desc' };
        if (sort === 'newest') orderBy = { createdAt: 'desc' };
        if (sort === 'stock_low') orderBy = { stock: 'asc' };

        const products = await prisma.product.findMany({
            where,
            orderBy,
            include: { images: true, category: true }
        });
        res.json(products);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};

export const getProjectById = async (req: Request, res: Response) => {
    const { id } = req.params as { id: string };
    try {
        const product = await prisma.product.findUnique({
            where: { id },
            include: { images: true, category: true }
        });
        if (!product) return res.status(404).json({ error: 'Product not found' });
        res.json(product);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};

export const createProduct = async (req: Request, res: Response) => {
    const { name, description, price, discountPrice, stock, categoryId, images, customizable, customizationOptions } = req.body;
    try {
        const product = await prisma.product.create({
            data: {
                name,
                description,
                price,
                discountPrice,
                stock,
                categoryId,
                customizable,
                customizationOptions,
                images: {
                    create: images.map((url: string, index: number) => ({
                        url,
                        isMain: index === 0
                    }))
                }
            },
            include: { images: true }
        });
        res.status(201).json(product);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};

export const updateProduct = async (req: Request, res: Response) => {
    const { id } = req.params as { id: string };
    const { name, description, price, discountPrice, stock, categoryId, images, customizable, customizationOptions, isActive } = req.body;
    try {
        const product = await prisma.product.update({
            where: { id },
            data: {
                name,
                description,
                price,
                discountPrice,
                stock,
                categoryId,
                customizable,
                customizationOptions,
                isActive,
                ...(images && {
                    images: {
                        deleteMany: {},
                        create: images.map((url: string, index: number) => ({
                            url,
                            isMain: index === 0
                        }))
                    }
                })
            },
            include: { images: true }
        });
        res.json(product);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};

export const deleteProduct = async (req: Request, res: Response) => {
    const { id } = req.params as { id: string };
    try {
        await prisma.product.delete({ where: { id } });
        res.json({ message: 'Product deleted successfully' });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};
