import { type Request, type Response } from 'express';
import { prisma } from '../services/db.service.js';

export const getAllCategories = async (req: Request, res: Response) => {
    try {
        const categories = await prisma.category.findMany({
            include: { _count: { select: { products: true } } }
        });
        res.json(categories);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};

export const createCategory = async (req: Request, res: Response) => {
    const { name, description, image } = req.body;
    try {
        const category = await prisma.category.create({
            data: { name, description, image }
        });
        res.status(201).json(category);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};
export const updateCategory = async (req: Request, res: Response) => {
    const { id } = req.params as { id: string };
    const { name, description, image } = req.body;
    try {
        const category = await prisma.category.update({
            where: { id },
            data: { name, description, image }
        });
        res.json(category);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};

export const deleteCategory = async (req: Request, res: Response) => {
    const { id } = req.params as { id: string };
    try {
        await prisma.category.delete({ where: { id } });
        res.json({ message: 'Category deleted successfully' });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};
