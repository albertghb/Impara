const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Create admin user
  const hashedPassword = await bcrypt.hash('admin123', 12)
  
  const admin = await prisma.user.upsert({
    where: { email: 'admin@imparanews.com' },
    update: {},
    create: {
      email: 'admin@imparanews.com',
      username: 'admin',
      password: hashedPassword,
      firstName: 'Admin',
      lastName: 'User',
      role: 'ADMIN',
      isActive: true,
    },
  })

  console.log('👤 Created admin user:', admin.email)

  // Create sample breaking news
  await prisma.breakingNews.createMany({
    data: [
      {
        title: 'Welcome to IMPARA NEWS Admin System',
        content: 'Your complete admin system is now ready! You can manage articles, breaking news, users, and more from this beautiful dashboard.',
        category: 'LOCAL',
        priority: 'IMPORTANT',
        image: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800&h=600&fit=crop',
        trending: true,
        isActive: true,
      },
      {
        title: 'System Successfully Configured',
        content: 'All backend APIs are working perfectly. You can now create articles, manage users, and configure your news platform.',
        category: 'TECHNOLOGY',
        priority: 'NORMAL',
        image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=600&fit=crop',
        trending: false,
        isActive: true,
      },
    ],
  })

  console.log('⚡ Created breaking news items')

  // Create sample article
  const article = await prisma.article.create({
    data: {
      title: 'IMPARA NEWS Platform Launch',
      slug: 'impara-news-platform-launch',
      content: `# Welcome to IMPARA NEWS

We're excited to announce the launch of our new news platform with a complete admin system.

## Features

- **Modern Design**: Beautiful glassmorphism UI with smooth animations
- **Complete Admin System**: Manage articles, breaking news, users, and settings
- **Responsive Design**: Works perfectly on desktop, tablet, and mobile
- **Secure Authentication**: JWT-based authentication with role management
- **File Management**: Upload and manage images with automatic optimization

## Getting Started

1. Login to the admin dashboard
2. Create your first article
3. Add breaking news updates
4. Manage your team members
5. Configure platform settings

Thank you for choosing IMPARA NEWS!`,
      excerpt: 'Announcing the launch of IMPARA NEWS platform with complete admin system, modern design, and powerful features.',
      category: 'LOCAL',
      tags: JSON.stringify(['launch', 'platform', 'news', 'admin']),
      status: 'PUBLISHED',
      featured: true,
      priority: 'IMPORTANT',
      coverImage: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=1200&h=800&fit=crop',
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&h=800&fit=crop',
        'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=1200&h=800&fit=crop'
      ]),
      views: 0,
      likes: 0,
      publishedAt: new Date(),
      authorId: admin.id,
    },
  })

  console.log('📰 Created sample article:', article.title)

  // Create sample settings
  await prisma.settings.createMany({
    data: [
      {
        key: 'site_name',
        value: 'IMPARA NEWS',
        type: 'string',
      },
      {
        key: 'site_description',
        value: 'Your trusted source for breaking news and updates',
        type: 'string',
      },
      {
        key: 'articles_per_page',
        value: '10',
        type: 'number',
      },
      {
        key: 'enable_comments',
        value: 'true',
        type: 'boolean',
      },
      {
        key: 'social_links',
        value: JSON.stringify({
          facebook: 'https://facebook.com/imparanews',
          twitter: 'https://twitter.com/imparanews',
          instagram: 'https://instagram.com/imparanews'
        }),
        type: 'json',
      },
    ],
  })

  console.log('⚙️ Created default settings')

  console.log('✅ Database seeded successfully!')
  console.log('\n🎉 You can now login with:')
  console.log('   Email: admin@imparanews.com')
  console.log('   Password: admin123')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error('❌ Seeding failed:', e)
    await prisma.$disconnect()
    process.exit(1)
  })
