import type { Request, Response } from 'express';
import { prisma } from '../services/db.service.js';

export const getProductReviews = async (req: Request, res: Response) => {
    const { id: productId } = req.params as { id: string };
    try {
        const reviews = await prisma.review.findMany({
            where: { productId },
            include: {
                user: {
                    select: { name: true, createdAt: true }
                }
            },
            orderBy: { createdAt: 'desc' }
        });
        res.json(reviews);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};

export const createReview = async (req: Request, res: Response) => {
    const { id: productId } = req.params as { id: string };
    const { rating, comment, images } = req.body;
    const userId = (req as any).user?.id;

    if (!userId) {
        return res.status(401).json({ error: 'Please login to leave a review.' });
    }

    try {
        const review = await prisma.review.create({
            data: {
                productId,
                userId,
                rating: Number(rating),
                comment,
                images: images || []
            }
        });
        res.status(201).json(review);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};
