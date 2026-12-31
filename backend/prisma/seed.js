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

  const lessonPlans = {
    'basic-english': [
      { title: 'Lesson 1: Greetings and Introductions', url: 'https://www.youtube.com/watch?v=Fxj0qydni_E', content: 'Learn subject pronouns, basic greetings, and how to introduce yourself in English.', duration: '12 min' },
      { title: 'Lesson 2: Basic Pronouns and the Verb To Be', url: 'https://www.youtube.com/watch?v=l0Xtt9WpHVY', content: 'Practice I, you, he, she and simple sentences with am, is, and are.', duration: '20 min' },
      { title: 'Lesson 3: Introducing Yourself', url: 'https://www.youtube.com/watch?v=zcsIUvGGiLE', content: 'Say your name, where you are from, and your age.', duration: '39 min' },
      { title: 'Lesson 4: English Basics in 30 Minutes', url: 'https://www.youtube.com/watch?v=juKd26qkNAw', content: 'Review greetings, questions, and everyday phrases.', duration: '30 min' },
      { title: 'Lesson 5: How to Learn English', url: 'https://www.youtube.com/watch?v=FWI9GEwJNzc', content: 'Tips and habits for building English skills.', duration: '15 min' },
      { title: 'Lesson 6: Basic English Course Overview', url: 'https://www.youtube.com/watch?v=J3Y__NhsMlo', content: 'Step-by-step overview of beginner English.', duration: '20 min' },
    ],
    'basic-math': [
      { title: 'Lesson 1: Addition and Subtraction', url: 'https://www.youtube.com/watch?v=4pB_ki1EmNc', content: 'Basic operations with whole numbers.', duration: '15 min' },
      { title: 'Lesson 2: Basic Addition (Khan Academy)', url: 'https://www.youtube.com/watch?v=AuX7nPBqDts', content: 'Visual ways to add numbers.', duration: '10 min' },
      { title: 'Lesson 3: Numbers and Number Sets', url: 'https://www.youtube.com/watch?v=yT3jh2aZN68', content: 'Natural numbers, integers, and rational numbers.', duration: '42 min' },
      { title: 'Lesson 4: Addition and Subtraction with Decimals', url: 'https://www.youtube.com/watch?v=e78_5WIssSU', content: 'Add and subtract whole and decimal numbers.', duration: '20 min' },
      { title: 'Lesson 5: Basic Math Full Course', url: 'https://www.youtube.com/watch?v=ouSBMI82cmk', content: '28 must-know topics for beginners.', duration: '60 min' },
      { title: 'Lesson 6: Natural Numbers', url: 'https://www.youtube.com/watch?v=pkFvTh8T44U', content: 'Properties of natural numbers and integers.', duration: '90 min' },
    ],
    'basic-science': [
      { title: 'Lesson 1: Introduction to Science', url: 'https://www.youtube.com/watch?v=QjFP7ywz3A0', content: 'What science is and how we study the world.', duration: '15 min' },
      { title: 'Lesson 2: Basic Chemistry Concepts', url: 'https://www.youtube.com/watch?v=bka20Q9TN6M', content: 'Periodic table, elements, and metric system.', duration: '25 min' },
      { title: 'Lesson 3: Physics Basics', url: 'https://www.youtube.com/watch?v=b1t41Q3xRM8', content: 'Distance, speed, force, and motion.', duration: '60 min' },
      { title: 'Lesson 4: Chemistry from Scratch', url: 'https://www.youtube.com/watch?v=mOt8jQZA4ok', content: 'Atoms, molecules, and the mole.', duration: '30 min' },
      { title: 'Lesson 5: Simple Science Introduction', url: 'https://www.youtube.com/watch?v=NAONjwUTLEg', content: 'Science for educators, students, and parents.', duration: '10 min' },
      { title: 'Lesson 6: Introduction to Chemistry', url: 'https://www.youtube.com/watch?v=ZuWa827qAao', content: 'Start chemistry from scratch.', duration: '20 min' },
    ],
    'basic-computer-skills': [
      { title: 'Lesson 1: Computer Basics for Beginners', url: 'https://www.youtube.com/watch?v=WGR0AFFaxwE', content: 'Keyboard, mouse, desktop, and files.', duration: '15 min' },
      { title: 'Lesson 2: Computer and Technology Basics', url: 'https://www.youtube.com/watch?v=y2kg3MOk1sY', content: 'Hardware, software, and operating systems.', duration: '20 min' },
      { title: 'Lesson 3: Computer Basics Tutorial', url: 'https://www.youtube.com/watch?v=rtnPIb6Dszk', content: 'Internet, hardware, and security basics.', duration: '20 min' },
      { title: 'Lesson 4: How to Use a Computer', url: 'https://www.youtube.com/watch?v=4qWKKjkr_wE', content: 'Six steps to feel confident with a PC.', duration: '12 min' },
      { title: 'Lesson 5: Introduction to Personal Computers', url: 'https://www.youtube.com/watch?v=LNI4WtLvkRk', content: 'Hardware, keyboard, and mouse.', duration: '96 min' },
      { title: 'Lesson 6: Basic Computer Skills for Adults', url: 'https://www.youtube.com/watch?v=qa6yUlkc6wA', content: 'From turning on the PC to shutting down.', duration: '30 min' },
    ],
    'digital-literacy': [
      { title: 'Lesson 1: What is Digital Literacy?', url: 'https://www.youtube.com/watch?v=_LElWqXi7Ag', content: 'Digital skills, platforms, and online learning.', duration: '5 min' },
      { title: 'Lesson 2: Digital Literacy Course', url: 'https://www.youtube.com/watch?v=ZNltc2suY3k', content: 'Using computers and the internet safely.', duration: '15 min' },
      { title: 'Lesson 3: Digital and Computer Literacy', url: 'https://www.youtube.com/watch?v=8fCQ_ZuL2TY', content: 'Search, Office, and cloud storage basics.', duration: '128 min' },
      { title: 'Lesson 4: Digital Citizenship', url: 'https://www.youtube.com/watch?v=f4B0q2oOLbs', content: 'Respect, passwords, and digital footprint.', duration: '13 min' },
      { title: 'Lesson 5: What is Digital Literacy? (Deakin)', url: 'https://www.youtube.com/watch?v=V4wU7uU-s3w', content: 'Digital skills in work and society.', duration: '4 min' },
      { title: 'Lesson 6: Computer Basics (Digi Skills)', url: 'https://www.youtube.com/watch?v=uPdYt5YABnU', content: 'Hardware, input devices, and operating systems.', duration: '16 min' },
    ],
    'intro-to-ai': [
      { title: 'Lesson 1: A Brief Introduction to AI', url: 'https://www.youtube.com/watch?v=V5SlozGUnLA', content: 'What AI is and how it helps daily life.', duration: '15 min' },
      { title: 'Lesson 2: AI Foundations for Beginners', url: 'https://www.youtube.com/watch?v=tchN4xa4pfg', content: 'Core concepts for absolute beginners.', duration: '30 min' },
      { title: 'Lesson 3: AI Basics', url: 'https://www.youtube.com/watch?v=VGFpV3Qj4as', content: 'Machine learning, deep learning, and LLMs.', duration: '60 min' },
      { title: 'Lesson 4: Google’s AI Course in 10 Minutes', url: 'https://www.youtube.com/watch?v=Yq0QkCxoTHM', content: 'AI, ML, deep learning, and generative AI.', duration: '10 min' },
      { title: 'Lesson 5: What is Artificial Intelligence?', url: 'https://www.youtube.com/watch?v=QkT3pJoz-IQ', content: 'Definition, examples, and branches of AI.', duration: '10 min' },
      { title: 'Lesson 6: Introduction to AI', url: 'https://www.youtube.com/watch?v=Al-o4eQyFYc', content: 'Beginner-friendly AI concepts.', duration: '65 min' },
    ],
    'coding-fundamentals-kids': [
      { title: 'Lesson 1: What is Coding?', url: 'https://www.youtube.com/watch?v=g1J4181W8ss', content: 'What coding is and why it matters.', duration: '3 min' },
      { title: 'Lesson 2: Programming for Kids', url: 'https://www.youtube.com/watch?v=_j4Lj-BT00g', content: 'Basic programming concepts for children.', duration: '4 min' },
      { title: 'Lesson 3: Scratch Coding Lesson 1', url: 'https://www.youtube.com/watch?v=4XYiESFU3Jo', content: 'Intro to Scratch and block coding.', duration: '10 min' },
      { title: 'Lesson 4: Block-Based Coding', url: 'https://www.youtube.com/watch?v=hxeLsf5arBg', content: 'Visual programming with blocks.', duration: '3 min' },
      { title: 'Lesson 5: What is Computer Coding?', url: 'https://www.youtube.com/watch?v=THOEQ5soVpY', content: 'Programs, software, and instructions.', duration: '3 min' },
      { title: 'Lesson 6: Python for Kids', url: 'https://www.youtube.com/watch?v=m8DXAsyaMK0', content: 'Beginner Python projects for kids.', duration: '60 min' },
    ],
  };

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
    // Replace any existing modules/lessons so the seed stays idempotent.
    await prisma.module.deleteMany({ where: { courseId: course.id } });

    const mod = await prisma.module.create({
      data: {
        id: crypto.randomUUID(),
        courseId: course.id,
        title: 'Module 1: Core Lessons',
        orderIndex: 1,
      },
    });

    const plans = lessonPlans[subj.slug] || [];
    for (let i = 0; i < plans.length; i++) {
      const plan = plans[i];
      await prisma.lesson.create({
        data: {
          id: crypto.randomUUID(),
          moduleId: mod.id,
          title: plan.title,
          videoUrl: plan.url,
          content: plan.content,
          orderIndex: i + 1,
          isFreePreview: i === 0,
        },
      });
    }
    console.log(`[SEED] Basic course: ${course.title} (${plans.length} lessons)`);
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
