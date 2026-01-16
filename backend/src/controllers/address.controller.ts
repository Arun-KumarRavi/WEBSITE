import { type Response } from 'express';
import { prisma } from '../services/db.service.js';
import { type AuthRequest } from '../middleware/auth.js';

export const getMyAddresses = async (req: AuthRequest, res: Response) => {
    if (!req.user) return res.status(401).json({ error: 'Not authenticated' });
    try {
        const addresses = await prisma.address.findMany({
            where: { userId: req.user.id },
            orderBy: { isDefault: 'desc' }
        });
        res.json(addresses);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};

export const createAddress = async (req: AuthRequest, res: Response) => {
    if (!req.user) return res.status(401).json({ error: 'Not authenticated' });
    const { type, name, phone, street, city, state, pincode, isDefault } = req.body;
    try {
        if (isDefault) {
            await prisma.address.updateMany({
                where: { userId: req.user.id },
                data: { isDefault: false }
            });
        }

        const address = await prisma.address.create({
            data: {
                userId: req.user.id,
                type,
                name,
                phone,
                street,
                city,
                state,
                pincode,
                isDefault: isDefault || false
            }
        });
        res.status(201).json(address);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};

export const updateAddress = async (req: AuthRequest, res: Response) => {
    if (!req.user) return res.status(401).json({ error: 'Not authenticated' });
    const { id } = req.params as { id: string };
    const { isDefault, ...data } = req.body;
    try {
        if (isDefault) {
            await prisma.address.updateMany({
                where: { userId: req.user.id },
                data: { isDefault: false }
            });
        }

        const address = await prisma.address.update({
            where: { id, userId: req.user.id },
            data: { ...data, isDefault }
        });
        res.json(address);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};

export const deleteAddress = async (req: AuthRequest, res: Response) => {
    if (!req.user) return res.status(401).json({ error: 'Not authenticated' });
    const { id } = req.params as { id: string };
    try {
        await prisma.address.delete({
            where: { id, userId: req.user.id }
        });
        res.status(204).send();
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};
