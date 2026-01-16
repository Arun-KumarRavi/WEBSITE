import { prisma } from './services/db.service.js';

async function main() {
  try {
    console.log('Testing connection via Prisma 7 + PG Adapter...');
    await prisma.$connect();
    console.log('✅ Connection successful!');

    // Test queries
    const userCount = await prisma.user.count();
    console.log(`User count: ${userCount}`);

    const productCount = await prisma.product.count();
    console.log(`Product count: ${productCount}`);

    const reviewCount = await prisma.review.count();
    console.log(`Review count: ${reviewCount}`);

  } catch (err) {
    console.error('❌ Connection failed:', err);
  } finally {
    await prisma.$disconnect();
  }
}

main();
