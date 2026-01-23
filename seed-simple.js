const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');
  
  // Create owner user
  const hash = await bcrypt.hash('owner123', 10);
  await prisma.user.create({
    data: {
      email: 'owner@hqcrm.com',
      passwordHash: hash,
      name: 'Owner',
      role: 'OWNER',
    },
  });
  
  console.log('✅ Created owner user: owner@hqcrm.com / owner123');
  console.log('🎉 Seed completed! You can now log in.');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
