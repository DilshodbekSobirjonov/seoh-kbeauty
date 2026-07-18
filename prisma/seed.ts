import { Pool } from 'pg'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '@prisma/client'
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
      images: ['https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=600&q=80'],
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
      images: ['https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=600&q=80'],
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
      images: ['https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?auto=format&fit=crop&w=600&q=80'],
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
      images: ['https://images.unsplash.com/photo-1570194065650-d99fb4a8031d?auto=format&fit=crop&w=600&q=80'],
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
      images: ['https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=600&q=80'],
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
      images: ['https://images.unsplash.com/photo-1596755389378-c31d21fd1273?auto=format&fit=crop&w=600&q=80'],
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
      images: ['https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=600&q=80'],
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
      images: ['https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=600&q=80'],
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
      images: ['https://images.unsplash.com/photo-1617897903246-719242758050?auto=format&fit=crop&w=600&q=80'],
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
      images: ['https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?auto=format&fit=crop&w=600&q=80'],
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
      images: ['https://images.unsplash.com/photo-1571781926291-c477ebfd024b?auto=format&fit=crop&w=600&q=80'],
      stock: 20,
      skinConcern: 'Anti-Aging',
      categoryId: skincare.id,
      brandId: brandMissha.id,
    },
  ]

  for (const p of productData) {
    await prisma.product.upsert({
      where: { slug: p.slug },
      update: { price: p.price, stock: p.stock, brandId: p.brandId },
      create: p,
    })
  }
  console.log('✅ Products created (' + productData.length + ')')

  // ─── Testimonials ───
  const testimonialData = [
    { name: 'Fatima Z.', quote: 'Ma peau n\'a jamais été aussi belle ! Le sérum Anua a transformé mon teint en seulement 2 semaines. Je recommande à 100%.', photoOrVideoUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80' },
    { name: 'Sara M.', quote: 'J\'ai essayé plein de marques mais rien ne vaut la K-Beauty de SEOH. Livraison rapide, produits authentiques et résultats visibles !', photoOrVideoUrl: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=400&q=80' },
    { name: 'Amina K.', quote: 'Le coffret Glass Skin est le meilleur cadeau que je me suis fait. Ma routine est complète et ma peau est lumineuse chaque matin.', photoOrVideoUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80' },
    { name: 'Nadia R.', quote: 'La crème solaire Beauty of Joseon est incroyable. Pas de traces blanches, pas de brillance, juste une protection parfaite au quotidien.', photoOrVideoUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80' },
    { name: 'Khadija B.', quote: 'Enfin une boutique au Maroc qui propose de vrais produits coréens. Le service client est top et les conseils personnalisés font toute la différence.', photoOrVideoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80' },
    { name: 'Salma H.', quote: 'Le nettoyant COSRX est devenu mon indispensable. Ma peau grasse est enfin maîtrisée sans être desséchée. Merci SEOH !', photoOrVideoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80' },
    { name: 'Yasmine A.', quote: 'Les prix sont justes pour des produits de cette qualité. En plus la livraison est rapide partout au Maroc. Boutique de confiance !', photoOrVideoUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80' },
    { name: 'Rim T.', quote: 'L\'ampoule Missha Night Repair a changé ma peau. Mes rides sont moins visibles et mon teint est plus uniforme. Un vrai miracle !', photoOrVideoUrl: 'https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?auto=format&fit=crop&w=400&q=80' },
  ]

  // Clear existing testimonials and re-seed
  await prisma.testimonial.deleteMany({})
  for (let i = 0; i < testimonialData.length; i++) {
    await prisma.testimonial.create({
      data: { ...testimonialData[i], order: i, isActive: true }
    })
  }
  console.log('✅ Testimonials created (' + testimonialData.length + ')')

  // ─── FAQs ───
  const faqData = [
    {
      questionFr: 'Vos produits sont-ils authentiques ?',
      answerFr: 'Oui, 100% authentiques. Nous travaillons directement avec les distributeurs agréés en Corée du Sud. Chaque produit est vérifié et certifié avant d\'être expédié.',
      questionAr: 'هل منتجاتكم أصلية؟',
      answerAr: 'نعم، 100% أصلية. نتعامل مباشرة مع الموزعين المعتمدين في كوريا الجنوبية. كل منتج يتم التحقق منه وتوثيقه قبل الشحن.',
    },
    {
      questionFr: 'Quels sont les délais de livraison ?',
      answerFr: 'La livraison prend 2-4 jours ouvrables pour Casablanca et les grandes villes, et 4-7 jours pour les zones rurales. La livraison est gratuite à partir de 500 MAD.',
      questionAr: 'ما هي مدة التوصيل؟',
      answerAr: 'يستغرق التوصيل 2-4 أيام عمل للدار البيضاء والمدن الكبرى، و4-7 أيام للمناطق النائية. التوصيل مجاني ابتداءً من 500 درهم.',
    },
    {
      questionFr: 'Comment choisir les bons produits pour ma peau ?',
      answerFr: 'Contactez-nous via notre page Contact ou par WhatsApp. Notre équipe de conseillers beauté vous orientera vers les produits adaptés à votre type de peau et vos préoccupations.',
      questionAr: 'كيف أختار المنتجات المناسبة لبشرتي؟',
      answerAr: 'تواصلوا معنا عبر صفحة الاتصال أو واتساب. فريق مستشاري الجمال لدينا سيوجهكم نحو المنتجات المناسبة لنوع بشرتكم.',
    },
    {
      questionFr: 'Acceptez-vous le paiement à la livraison ?',
      answerFr: 'Oui ! Nous proposons le paiement à la livraison (COD) dans tout le Maroc. Vous ne payez qu\'à la réception de votre commande.',
      questionAr: 'هل تقبلون الدفع عند الاستلام؟',
      answerAr: 'نعم! نقدم الدفع عند الاستلام في جميع أنحاء المغرب. تدفعون فقط عند استلام طلبكم.',
    },
    {
      questionFr: 'Puis-je retourner un produit ?',
      answerFr: 'Les retours sont acceptés dans les 7 jours suivant la réception si le produit est non ouvert et dans son emballage d\'origine. Contactez notre service client pour initier un retour.',
      questionAr: 'هل يمكنني إرجاع منتج؟',
      answerAr: 'يتم قبول المرتجعات خلال 7 أيام من الاستلام إذا كان المنتج غير مفتوح وفي عبوته الأصلية. تواصلوا مع خدمة العملاء لبدء عملية الإرجاع.',
    },
  ]

  await prisma.fAQ.deleteMany({})
  for (let i = 0; i < faqData.length; i++) {
    await prisma.fAQ.create({
      data: { ...faqData[i], order: i, isActive: true }
    })
  }
  console.log('✅ FAQs created (' + faqData.length + ')')

  // ─── Admin user ───
  await prisma.admin.upsert({
    where: { email: 'admin@seoh.ma' },
    update: {},
    create: {
      email: 'admin@seoh.ma',
      passwordHash: '$2b$10$5wJOfhC029fygOCZQKpC8OwTnWhPTKWuqZPFaXRZD2Z/laz4IBOwu'
    }
  })
  console.log('✅ Admin user created (admin@seoh.ma / password123)')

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
