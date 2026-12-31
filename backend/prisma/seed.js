/**
 * NexusLearn Database Seed Script
 * Populates initial system assets and an admin user for development.
 *
 * Run: npx prisma db seed
 */

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const prisma = new PrismaClient();

async function main() {
  console.log('[SEED] Starting database seed...');

  // ── Create default admin user ──
  const adminPasswordHash = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@nexuslearn.app' },
    update: {},
    create: {
      id: crypto.randomUUID(),
      email: 'admin@nexuslearn.app',
      passwordHash: adminPasswordHash,
      fullName: 'System Administrator',
      role: 'ADMIN',
      phone: '+233200000000',
    },
  });
  console.log(`[SEED] Admin user: ${admin.email} / admin123`);

  // ── Create sample creator ──
  const creatorPasswordHash = await bcrypt.hash('creator123', 10);
  const creator = await prisma.user.upsert({
    where: { email: 'creator@nexuslearn.app' },
    update: {},
    create: {
      id: crypto.randomUUID(),
      email: 'creator@nexuslearn.app',
      passwordHash: creatorPasswordHash,
      fullName: 'Kofi Mensah',
      role: 'ADMIN',
      phone: '+233201234567',
    },
  });
  console.log(`[SEED] Creator user: ${creator.email} / creator123`);

  // ── Create sample student ──
  const studentPasswordHash = await bcrypt.hash('student123', 10);
  const student = await prisma.user.upsert({
    where: { email: 'student@nexuslearn.app' },
    update: {},
    create: {
      id: crypto.randomUUID(),
      email: 'student@nexuslearn.app',
      passwordHash: studentPasswordHash,
      fullName: 'Ama Osei',
      role: 'STUDENT',
      phone: '+233205555555',
    },
  });
  console.log(`[SEED] Student user: ${student.email} / student123`);

  // (Sample marketing/sales courses removed — only educational basic courses are seeded.)

  // ── Create basic courses (included for all students) ──
  const basicSubjects = [
    { title: 'Basic English', slug: 'basic-english', desc: 'Core English reading, writing, and communication skills.' },
    { title: 'Basic Math', slug: 'basic-math', desc: 'Fundamental arithmetic, algebra, and problem solving.' },
    { title: 'Basic Science', slug: 'basic-science', desc: 'Introduction to science concepts and experiments.' },
    { title: 'Basic Computer Skills', slug: 'basic-computer-skills', desc: 'Computer basics: hardware, software, typing, and safe internet use.' },
    { title: 'Digital Literacy', slug: 'digital-literacy', desc: 'Using digital tools, search, and online safety for everyday learning.' },
    { title: 'Introduction to Artificial Intelligence', slug: 'intro-to-ai', desc: 'What AI is, how it helps learning, and using AI tools responsibly.' },
    { title: 'Coding Fundamentals for Kids', slug: 'coding-fundamentals-kids', desc: 'Logic, sequences, and simple programming concepts for children.' },
  ];

  for (const subj of basicSubjects) {
    const course = await prisma.course.upsert({
      where: { slug: subj.slug },
      update: {},
      create: {
        id: crypto.randomUUID(),
        creatorId: creator.id,
        title: subj.title,
        slug: subj.slug,
        description: subj.desc,
        type: 'DIGITAL',
        status: 'PUBLISHED',
        priceGhs: 0,
        isBasic: true,
        teaserUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      },
    });
    const mod = await prisma.module.create({
      data: {
        id: crypto.randomUUID(),
        courseId: course.id,
        title: 'Module 1: Getting Started',
        orderIndex: 1,
      },
    });
    await prisma.lesson.create({
      data: {
        id: crypto.randomUUID(),
        moduleId: mod.id,
        title: 'Lesson 1: Introduction',
        videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        content: 'Welcome to ' + subj.title + '.',
        orderIndex: 1,
        isFreePreview: true,
      },
    });
    console.log(`[SEED] Basic course: ${course.title}`);
  }

  // ── Enroll all existing students in basic courses ──
  const allStudents = await prisma.user.findMany({ where: { role: 'STUDENT' }, select: { id: true } });
  const allBasicCourses = await prisma.course.findMany({ where: { isBasic: true, status: 'PUBLISHED' }, select: { id: true } });
  for (const s of allStudents) {
    for (const bc of allBasicCourses) {
      await prisma.enrollment.upsert({
        where: { studentId_courseId: { studentId: s.id, courseId: bc.id } },
        update: {},
        create: {
          id: crypto.randomUUID(),
          studentId: s.id,
          courseId: bc.id,
          accessGranted: true,
          progress: 0,
        },
      });
    }
  }
  console.log(`[SEED] Enrolled ${allStudents.length} students in ${allBasicCourses.length} basic courses`);

  // ── Create system assets ──
  const systemAssets = [
    { key: 'LOGO_MAIN', fileUrl: '/assets/branding/logo-main.svg', mimeType: 'image/svg+xml' },
    { key: 'LOGO_MAIN_LIGHT', fileUrl: '/assets/branding/logo-main-light.svg', mimeType: 'image/svg+xml' },
    { key: 'LOGO_NEXA', fileUrl: '/assets/branding/logo-nexa.svg', mimeType: 'image/svg+xml' },
    { key: 'PLACEHOLDER_COURSE', fileUrl: '/assets/branding/placeholder-course.jpg', mimeType: 'image/jpeg' },
    { key: 'PLACEHOLDER_AVATAR', fileUrl: '/assets/branding/placeholder-avatar.png', mimeType: 'image/png' },
  ];

  for (const asset of systemAssets) {
    await prisma.systemAsset.upsert({
      where: { key: asset.key },
      update: {},
      create: {
        id: crypto.randomUUID(),
        ...asset,
      },
    });
  }
  console.log(`[SEED] ${systemAssets.length} system assets seeded`);

  console.log('[SEED] Database seeding complete!');
}

main()
  .catch((e) => {
    console.error('[SEED ERROR]', e.message);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
