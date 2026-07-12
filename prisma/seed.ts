import { Pool } from 'pg'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '@prisma/client'

const connectionString = process.env.DATABASE_URL
const pool = new Pool({ connectionString })
const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

async function main() {
  console.log('Seeding data...')
  
  // Create Category
  const skincare = await prisma.category.upsert({
    where: { slug: 'skincare' },
    update: {},
    create: {
      name: 'Skincare',
      slug: 'skincare',
      description: 'Korean Skincare Products'
    }
  })

  // Create Product
  await prisma.product.upsert({
    where: { slug: 'snail-mucin-essence' },
    update: {},
    create: {
      name: 'Advanced Snail 96 Mucin Power Essence',
      slug: 'snail-mucin-essence',
      description: 'Formulated with 96% Snail Secretion Filtrate (Mucin), this essence protects the skin from moisture loss while keeping the skin texture smooth and healthy.',
      price: 250,
      images: ['https://example.com/snail-mucin.jpg'],
      stock: 50,
      skinConcern: 'dryness',
      categoryId: skincare.id
    }
  })

  // Create Admin User (admin@seoh.ma / password123)
  await prisma.admin.upsert({
    where: { email: 'admin@seoh.ma' },
    update: {
      passwordHash: '$2b$10$5wJOfhC029fygOCZQKpC8OwTnWhPTKWuqZPFaXRZD2Z/laz4IBOwu' // actual hashed 'password123'
    },
    create: {
      email: 'admin@seoh.ma',
      passwordHash: '$2b$10$5wJOfhC029fygOCZQKpC8OwTnWhPTKWuqZPFaXRZD2Z/laz4IBOwu' // actual hashed 'password123'
    }
  })

  console.log('Seed completed successfully.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
