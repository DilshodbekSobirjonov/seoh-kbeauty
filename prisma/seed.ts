import { Pool } from 'pg'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import 'dotenv/config'

const connectionString = process.env.DATABASE_URL
const pool = new Pool({ connectionString })
const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

async function main() {
  console.log('🌱 Seeding data...')

  // ─── Categories ───
  const skincare = await prisma.category.upsert({
    where: { slug: 'skincare' },
    update: {},
    create: { name: 'Skincare', slug: 'skincare', description: 'Soins du visage et du corps coréens' }
  })
  const cosmetics = await prisma.category.upsert({
    where: { slug: 'cosmetics' },
    update: {},
    create: { name: 'Cosmétiques', slug: 'cosmetics', description: 'Maquillage et teint K-Beauty' }
  })
  const giftSets = await prisma.category.upsert({
    where: { slug: 'gift-sets' },
    update: {},
    create: { name: 'Coffrets Cadeaux', slug: 'gift-sets', description: 'Coffrets prestige prêts à offrir' }
  })
  console.log('✅ Categories created')

  // ─── Brands ───
  const brandAnua = await prisma.brand.upsert({
    where: { slug: 'anua' },
    update: {},
    create: { name: 'Anua', slug: 'anua', logoUrl: null }
  })
  const brandCosrx = await prisma.brand.upsert({
    where: { slug: 'cosrx' },
    update: {},
    create: { name: 'COSRX', slug: 'cosrx', logoUrl: null }
  })
  const brandBeautyOfJoseon = await prisma.brand.upsert({
    where: { slug: 'beauty-of-joseon' },
    update: {},
    create: { name: 'Beauty of Joseon', slug: 'beauty-of-joseon', logoUrl: null }
  })
  const brandTortuex = await prisma.brand.upsert({
    where: { slug: 'torriden' },
    update: {},
    create: { name: 'Torriden', slug: 'torriden', logoUrl: null }
  })
  const brandSkinFood = await prisma.brand.upsert({
    where: { slug: 'skin-food' },
    update: {},
    create: { name: 'Skin Food', slug: 'skin-food', logoUrl: null }
  })
  const brandMissha = await prisma.brand.upsert({
    where: { slug: 'missha' },
    update: {},
    create: { name: 'Missha', slug: 'missha', logoUrl: null }
  })
  console.log('✅ Brands created')

  // ─── Products ───
  const productData = [
    {
      name: 'COSRX Advanced Snail 96 Mucin Power Essence',
      slug: 'cosrx-snail-96-mucin-essence',
      description: 'Essence légère formulée avec 96% de filtrat de sécrétion d\'escargot. Hydrate en profondeur, répare la peau et atténue les cicatrices d\'acné. Texture gel non collante qui laisse la peau douce et rebondie.',
      price: 289,
      images: [],
      stock: 45,
      skinConcern: 'Hydration',
      categoryId: skincare.id,
      brandId: brandCosrx.id,
    },
    {
      name: 'Anua Heartleaf 77% Soothing Toner',
      slug: 'anua-heartleaf-77-toner',
      description: 'Tonique apaisant à base de 77% d\'extrait de Heartleaf. Calme les rougeurs, hydrate et prépare la peau pour les soins suivants. Idéal pour les peaux sensibles et réactives.',
      price: 249,
      images: [],
      stock: 38,
      skinConcern: 'Soothing',
      categoryId: skincare.id,
      brandId: brandAnua.id,
    },
    {
      name: 'Beauty of Joseon Glow Serum',
      slug: 'beauty-of-joseon-glow-serum',
      description: 'Sérum éclaircissant à base de propolis et de niacinamide. Illumine le teint terne, réduit les taches brunes et unifie la peau. Texture soyeuse qui pénètre rapidement.',
      price: 319,
      images: [],
      stock: 52,
      skinConcern: 'Brightening',
      categoryId: skincare.id,
      brandId: brandBeautyOfJoseon.id,
    },
    {
      name: 'Torriden DIVE-IN Low Molecule Hyaluronic Acid Serum',
      slug: 'torriden-dive-in-hyaluronic-serum',
      description: 'Sérum hydratant intensif à l\'acide hyaluronique de faible poids moléculaire. Pénètre 5 couches de la peau pour une hydratation durable de 72 heures. Sans parfum, sans alcool.',
      price: 269,
      images: [],
      stock: 60,
      skinConcern: 'Hydration',
      categoryId: skincare.id,
      brandId: brandTortuex.id,
    },
    {
      name: 'COSRX Low pH Good Morning Gel Cleanser',
      slug: 'cosrx-low-ph-cleanser',
      description: 'Nettoyant gel doux au pH bas (5.0-6.0) avec de l\'acide salicylique BHA. Nettoie en profondeur sans dessécher la peau. Parfait pour la routine matinale.',
      price: 169,
      images: [],
      stock: 75,
      skinConcern: 'Acne',
      categoryId: skincare.id,
      brandId: brandCosrx.id,
    },
    {
      name: 'Beauty of Joseon Relief Sun SPF50+',
      slug: 'beauty-of-joseon-relief-sun',
      description: 'Crème solaire organique SPF50+ PA++++ à base de riz et probiotiques. Texture légère et non grasse qui laisse un fini naturel. Protection solaire quotidienne sans traces blanches.',
      price: 199,
      images: [],
      stock: 90,
      skinConcern: 'Anti-Aging',
      categoryId: skincare.id,
      brandId: brandBeautyOfJoseon.id,
    },
    {
      name: 'Missha M Perfect Cover BB Cream',
      slug: 'missha-perfect-cover-bb-cream',
      description: 'BB crème multi-fonctions avec SPF42 PA+++. Couvrance naturelle, hydratation et protection solaire en un seul produit. Fini semi-mat longue tenue pour un teint glass skin.',
      price: 229,
      images: [],
      stock: 35,
      skinConcern: 'Brightening',
      categoryId: cosmetics.id,
      brandId: brandMissha.id,
    },
    {
      name: 'Skin Food Royal Honey Essential Queen\'s Cream',
      slug: 'skin-food-royal-honey-cream',
      description: 'Crème nourrissante au miel royal et propolis. Restaure la barrière cutanée, combat les signes de l\'âge et nourrit les peaux sèches en profondeur. Texture riche et enveloppante.',
      price: 349,
      images: [],
      stock: 28,
      skinConcern: 'Anti-Aging',
      categoryId: skincare.id,
      brandId: brandSkinFood.id,
    },
    {
      name: 'Coffret Glass Skin Routine Complète',
      slug: 'coffret-glass-skin-routine',
      description: 'Coffret premium contenant les 5 étapes essentielles de la routine Glass Skin : nettoyant, tonique, sérum, crème et masque de nuit. Emballage cadeau luxueux inclus.',
      price: 899,
      images: ['/images/giftbox-hero.jpg'],
      stock: 15,
      skinConcern: 'Hydration',
      categoryId: giftSets.id,
      brandId: brandCosrx.id,
    },
    {
      name: 'Anua Peach 70 Niacin Serum',
      slug: 'anua-peach-70-niacin-serum',
      description: 'Sérum éclaircissant à 70% d\'extrait de pêche et 10% de niacinamide. Réduit l\'apparence des pores, unifie le teint et donne un éclat naturel de pêche à la peau.',
      price: 279,
      images: [],
      stock: 42,
      skinConcern: 'Brightening',
      categoryId: skincare.id,
      brandId: brandAnua.id,
    },
    {
      name: 'COSRX AHA/BHA Clarifying Treatment Toner',
      slug: 'cosrx-aha-bha-toner',
      description: 'Tonique exfoliant doux aux AHA et BHA naturels. Élimine les cellules mortes, prévient les points noirs et affine le grain de peau. Usage quotidien recommandé.',
      price: 189,
      images: [],
      stock: 55,
      skinConcern: 'Acne',
      categoryId: skincare.id,
      brandId: brandCosrx.id,
    },
    {
      name: 'Missha Time Revolution Night Repair Ampoule',
      slug: 'missha-time-revolution-ampoule',
      description: 'Ampoule anti-âge de nuit avec technologie de fermentation. Stimule le renouvellement cellulaire, réduit les rides et ridules, et donne un éclat juvénile au réveil.',
      price: 399,
      images: [],
      stock: 20,
      skinConcern: 'Anti-Aging',
      categoryId: skincare.id,
      brandId: brandMissha.id,
    },
  ]

  if (process.env.SEED_DEMO_CATALOG === 'true') {
    for (const p of productData) {
      await prisma.product.upsert({
        where: { slug: p.slug },
        update: {},
        create: p,
      })
    }
    console.log('✅ Demo products created (' + productData.length + ')')
  } else {
    console.log('ℹ️ Demo products skipped. Set SEED_DEMO_CATALOG=true only for local/staging demo data.')
  }

  // Reviews are intentionally not seeded. Upload real customer chat screenshots
  // from Admin → Reviews; repeat seed runs must never replace or delete them.

  // ─── FAQs ───
  const faqData = [
    {
      questionFr: 'Vos produits sont-ils authentiques ?',
      answerFr: 'Oui, 100% authentiques. Nous travaillons directement avec les distributeurs agréés en Corée du Sud. Chaque produit est vérifié et certifié avant d\'être expédié.',
      questionEn: 'Are your products authentic?',
      answerEn: 'Yes. We source products through authorized distributors in South Korea and verify them before shipping.',
      questionAr: 'هل منتجاتكم أصلية؟',
      answerAr: 'نعم، 100% أصلية. نتعامل مباشرة مع الموزعين المعتمدين في كوريا الجنوبية. كل منتج يتم التحقق منه وتوثيقه قبل الشحن.',
    },
    {
      questionFr: 'Quels sont les délais de livraison ?',
      answerFr: 'La livraison prend 2-4 jours ouvrables pour Casablanca et les grandes villes, et 4-7 jours pour les zones rurales. La livraison est gratuite à partir de 500 MAD.',
      questionEn: 'How long does delivery take?',
      answerEn: 'Delivery takes 2–4 business days in Casablanca and major cities, and 4–7 days in rural areas. Delivery is free for orders of 500 MAD or more.',
      questionAr: 'ما هي مدة التوصيل؟',
      answerAr: 'يستغرق التوصيل 2-4 أيام عمل للدار البيضاء والمدن الكبرى، و4-7 أيام للمناطق النائية. التوصيل مجاني ابتداءً من 500 درهم.',
    },
    {
      questionFr: 'Comment choisir les bons produits pour ma peau ?',
      answerFr: 'Contactez-nous via notre page Contact ou par WhatsApp. Notre équipe de conseillers beauté vous orientera vers les produits adaptés à votre type de peau et vos préoccupations.',
      questionEn: 'How do I choose the right products for my skin?',
      answerEn: 'Contact us through the Contact page or WhatsApp. Our beauty advisers can help you select products for your skin type and concerns.',
      questionAr: 'كيف أختار المنتجات المناسبة لبشرتي؟',
      answerAr: 'تواصلوا معنا عبر صفحة الاتصال أو واتساب. فريق مستشاري الجمال لدينا سيوجهكم نحو المنتجات المناسبة لنوع بشرتكم.',
    },
    {
      questionFr: 'Acceptez-vous le paiement à la livraison ?',
      answerFr: 'Oui ! Nous proposons le paiement à la livraison (COD) dans tout le Maroc. Vous ne payez qu\'à la réception de votre commande.',
      questionEn: 'Do you accept Cash on Delivery?',
      answerEn: 'Yes. Cash on Delivery is available throughout Morocco, so you pay only when your order arrives.',
      questionAr: 'هل تقبلون الدفع عند الاستلام؟',
      answerAr: 'نعم! نقدم الدفع عند الاستلام في جميع أنحاء المغرب. تدفعون فقط عند استلام طلبكم.',
    },
    {
      questionFr: 'Puis-je retourner un produit ?',
      answerFr: 'Les retours sont acceptés dans les 7 jours suivant la réception si le produit est non ouvert et dans son emballage d\'origine. Contactez notre service client pour initier un retour.',
      questionEn: 'Can I return a product?',
      answerEn: 'Returns are accepted within seven days of delivery when the product is unopened and in its original packaging. Contact customer support to begin a return.',
      questionAr: 'هل يمكنني إرجاع منتج؟',
      answerAr: 'يتم قبول المرتجعات خلال 7 أيام من الاستلام إذا كان المنتج غير مفتوح وفي عبوته الأصلية. تواصلوا مع خدمة العملاء لبدء عملية الإرجاع.',
    },
  ]

  const faqCount = await prisma.fAQ.count()
  if (faqCount === 0) {
    for (let i = 0; i < faqData.length; i++) {
      await prisma.fAQ.create({
        data: { ...faqData[i], order: i, isActive: true }
      })
    }
    console.log('✅ FAQs created (' + faqData.length + ')')
  } else {
    console.log('ℹ️ Existing FAQs preserved (' + faqCount + ')')
  }

  // ─── Admin user ───
  const adminEmail = (process.env.ADMIN_EMAIL || 'sobirjonovdilshodbek1@gmail.com').trim().toLowerCase()
  let admin = await prisma.admin.findFirst({ orderBy: { createdAt: 'asc' } })
  if (!admin) {
    const initialPassword = process.env.ADMIN_INITIAL_PASSWORD
    if (!initialPassword || initialPassword.length < 12) {
      throw new Error('ADMIN_INITIAL_PASSWORD must contain at least 12 characters for the first seed run.')
    }
    admin = await prisma.admin.create({
      data: { email: adminEmail, passwordHash: await bcrypt.hash(initialPassword, 12) }
    })
  }
  await prisma.siteSettings.upsert({
    where: { id: 'default' },
    update: {},
    create: { id: 'default', adminRecoveryEmail: admin.email },
  })
  console.log('✅ Admin account and recovery settings are ready')

  console.log('\n🎉 Seed completed successfully!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
