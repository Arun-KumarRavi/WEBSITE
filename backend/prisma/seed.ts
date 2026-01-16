import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
    const categories = [
        { name: 'Photo Frames', description: 'Customized wooden and glass frames' },
        { name: 'Gift Hampers', description: 'Curated luxury hampers' },
        { name: 'Cakes & Flowers', description: 'Fresh cakes and floral arrangements' },
        { name: 'Personalized Gifts', description: 'Name gifts, message gifts and more' },
    ];

    for (const cat of categories) {
        await prisma.category.upsert({
            where: { name: cat.name },
            update: {},
            create: cat,
        });
    }

    console.log('✅ Categories seeded');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
