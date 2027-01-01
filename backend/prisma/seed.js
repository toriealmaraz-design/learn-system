/**
 * NexusLearn Database Seed Script
 * Populates initial system assets and an admin user for development.
 *
 * Lesson content lives in backend/prisma/data/<slug>.json (one file per course)
 * so this script stays small and editable.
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

  // ── Basic courses (included for all students) ──
  const basicSubjects = [
    { title: 'Basic English', slug: 'basic-english', desc: 'Core English reading, writing, and communication skills.', subject: 'English' },
    { title: 'Basic Math', slug: 'basic-math', desc: 'Fundamental arithmetic, algebra, and problem solving.', subject: 'Math' },
    { title: 'Basic Science', slug: 'basic-science', desc: 'Introduction to science concepts and experiments.', subject: 'Science' },
    { title: 'Basic Computer Skills', slug: 'basic-computer-skills', desc: 'Computer basics: hardware, software, typing, and safe internet use.', subject: 'Computing' },
    { title: 'Digital Literacy', slug: 'digital-literacy', desc: 'Using digital tools, search, and online safety for everyday learning.', subject: 'Computing' },
    { title: 'Introduction to Artificial Intelligence', slug: 'intro-to-ai', desc: 'What AI is, how it helps learning, and using AI tools responsibly.', subject: 'AI' },
    { title: 'Coding Fundamentals for Kids', slug: 'coding-fundamentals-kids', desc: 'Logic, sequences, and simple programming concepts for children.', subject: 'Coding' },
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
        level: 'Beginner',
        subject: subj.subject,
        teaserUrl: 'https://www.youtube.com/watch?v=Fxj0qydni_E',
      },
    });
    await prisma.module.deleteMany({ where: { courseId: course.id } });

    const data = require('./data/' + subj.slug + '.json');

    const mod = await prisma.module.create({
      data: { id: crypto.randomUUID(), courseId: course.id, title: 'Module 1: Core Lessons', orderIndex: 1 },
    });
    for (let i = 0; i < data.lessons.length; i++) {
      const plan = data.lessons[i];
      await prisma.lesson.create({
        data: {
          id: crypto.randomUUID(),
          moduleId: mod.id,
          title: plan.title,
          videoUrl: plan.url || null,
          content: plan.content,
          orderIndex: i + 1,
          isFreePreview: i === 0,
        },
      });
    }

    if (data.extended && data.extended.length) {
      const extMod = await prisma.module.create({
        data: { id: crypto.randomUUID(), courseId: course.id, title: 'Module 2: Extended Practice (GES)', orderIndex: 2 },
      });
      for (let i = 0; i < data.extended.length; i++) {
        const plan = data.extended[i];
        await prisma.lesson.create({
          data: {
            id: crypto.randomUUID(),
            moduleId: extMod.id,
            title: plan.title,
            videoUrl: plan.url || null,
            content: plan.content,
            orderIndex: i + 1,
            isFreePreview: false,
          },
        });
      }
      console.log(`[SEED]   + extended module: ${data.extended.length} lessons`);
    }
    console.log(`[SEED] Basic course: ${course.title} (${data.lessons.length} lessons)`);
  }

  // ── Interactive courses (from integrated repos) ──
  const interactiveSubjects = [
    { title: 'Python Programming', slug: 'python-programming', desc: 'Learn Python from your first print to functions and dictionaries. Practice runs in your browser.', subject: 'Coding', level: 'Beginner' },
    { title: 'Python: Learn Code', slug: 'python-learn-code', desc: 'Python course from Learn Code Foundation, 39 lessons from first steps to practice.', subject: 'Coding', level: 'Beginner' },
    { title: 'Web Development', slug: 'web-development', desc: 'Build real web pages with HTML, CSS, and JavaScript.', subject: 'Web Development', level: 'Beginner' },
    { title: 'English Reading', slug: 'english-reading', desc: 'Learn to read from letter sounds to short stories.', subject: 'English', level: 'Beginner' },
    { title: 'Platform Zero: Web Design', slug: 'platform-zero-web-design', desc: 'Design clean, accessible, responsive web pages.', subject: 'Web Development', level: 'Intermediate' },
  ];

  for (const subj of interactiveSubjects) {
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
        level: subj.level || 'Beginner',
        subject: subj.subject || '',
        teaserUrl: 'https://www.youtube.com/watch?v=Fxj0qydni_E',
      },
    });
    await prisma.module.deleteMany({ where: { courseId: course.id } });
    const mod = await prisma.module.create({
      data: { id: crypto.randomUUID(), courseId: course.id, title: 'Module 1: Core Lessons', orderIndex: 1 },
    });
    const data = require('./data/' + subj.slug + '.json');
    for (let i = 0; i < data.lessons.length; i++) {
      const plan = data.lessons[i];
      await prisma.lesson.create({
        data: {
          id: crypto.randomUUID(),
          moduleId: mod.id,
          title: plan.title,
          videoUrl: plan.url || null,
          content: plan.content,
          orderIndex: i + 1,
          isFreePreview: i === 0,
        },
      });
    }
    console.log(`[SEED] Interactive course: ${course.title} (${data.lessons.length} lessons)`);
  }

  // ── Web Development for Beginners (Microsoft curriculum) ──
  {
    const wdData = require('./data/web-development-for-beginners.json');
    const wdCourse = await prisma.course.upsert({
      where: { slug: 'web-development-for-beginners' },
      update: {},
      create: {
        id: crypto.randomUUID(),
        creatorId: creator.id,
        title: 'Web Development for Beginners',
        slug: 'web-development-for-beginners',
        description: "Learn the fundamentals of web development with Microsoft Cloud Advocates' 12-week comprehensive course. 24 lessons covering JavaScript, CSS, and HTML through hands-on projects like terrariums, browser extensions, and space games. Includes pre- and post-lesson quizzes, knowledge checks, challenges, and supplemental reading.",
        type: 'DIGITAL',
        status: 'PUBLISHED',
        priceGhs: 0,
        isBasic: true,
        level: 'Beginner',
        subject: 'Web Development',
        teaserUrl: 'https://www.youtube.com/watch?v=Fxj0qydni_E',
      },
    });
    await prisma.module.deleteMany({ where: { courseId: wdCourse.id } });
    for (let mi = 0; mi < wdData.modules.length; mi++) {
      const m = wdData.modules[mi];
      const wdMod = await prisma.module.create({
        data: { id: crypto.randomUUID(), courseId: wdCourse.id, title: m.title, orderIndex: m.orderIndex || (mi + 1) },
      });
      for (let li = 0; li < m.lessons.length; li++) {
        const l = m.lessons[li];
        await prisma.lesson.create({
          data: {
            id: crypto.randomUUID(),
            moduleId: wdMod.id,
            title: l.title,
            videoUrl: null,
            content: l.content,
            orderIndex: l.orderIndex || (li + 1),
            isFreePreview: !!l.isFreePreview,
          },
        });
      }
    }
    console.log('[SEED] Web Development for Beginners course: 24 lessons');
  }

  // ── Platform Zero courses (interactive code school) ──
  const platformZeroCourses = [
    { title: 'Platform Zero: Python', slug: 'platform-zero-py', desc: 'Your first language, from the first line to a small database. Most other courses lean on this one.', subject: 'Programming Languages', level: 'Beginner' },
    { title: 'Platform Zero: JavaScript', slug: 'platform-zero-js', desc: 'Start from nothing and end up reading any line of JavaScript with its reasons: values, functions, objects, and everything that takes time.', subject: 'Programming Languages', level: 'Beginner' },
    { title: 'Platform Zero: TypeScript', slug: 'platform-zero-ts', desc: 'Types that catch mistakes while you type, from the first error to types that work things out.', subject: 'Programming Languages', level: 'Intermediate' },
    { title: 'Platform Zero: SQL', slug: 'platform-zero-sql', desc: 'Ask questions of real tables, starting with what a table is, and learn why some answers are slow.', subject: 'Programming Languages', level: 'Beginner' },
    { title: 'Platform Zero: Go', slug: 'platform-zero-go', desc: 'A small language for servers and tools, with concurrency built in and explained step by step.', subject: 'Programming Languages', level: 'Intermediate' },
    { title: 'Platform Zero: C++', slug: 'platform-zero-cpp', desc: 'Memory, ownership and speed, drawn and explained. The language of trading systems, games and engines.', subject: 'Programming Languages', level: 'Advanced' },
    { title: 'Platform Zero: HTML and CSS', slug: 'platform-zero-web', desc: 'Pages that mean something, look right on every screen, and work for everyone.', subject: 'Web Development', level: 'Beginner' },
    { title: 'Platform Zero: The browser', slug: 'platform-zero-dom', desc: 'What a page can do once it loads: events, the network, storage, speed and safety.', subject: 'Web Development', level: 'Intermediate' },
    { title: 'Platform Zero: React', slug: 'platform-zero-react', desc: 'Components, state and effects, up to forms, data and tests, and how React works inside.', subject: 'Web Development', level: 'Intermediate' },
    { title: 'Platform Zero: Next.js', slug: 'platform-zero-next', desc: 'Pages on the server and the client: routing, streaming, caching and server functions.', subject: 'Web Development', level: 'Advanced' },
    { title: 'Platform Zero: Frameworks', slug: 'platform-zero-frame', desc: 'Vue, Svelte and Angular next to React, and the ideas they all share.', subject: 'Web Development', level: 'Intermediate' },
    { title: 'Platform Zero: Backend', slug: 'platform-zero-api', desc: 'Servers, databases, sign-in and security, with real Node code and a real database in the page.', subject: 'Web Development', level: 'Intermediate' },
    { title: 'Platform Zero: Interface design', slug: 'platform-zero-ux', desc: 'From nothing to a portfolio: how people see, layout, type and colour, Figma, whole flows, research, testing, and getting hired.', subject: 'Software Engineering', level: 'Beginner' },
    { title: 'Platform Zero: From idea to release', slug: 'platform-zero-ship', desc: 'How software gets planned, started, built, released and looked after.', subject: 'Software Engineering', level: 'Intermediate' },
    { title: 'Platform Zero: Security', slug: 'platform-zero-sec', desc: 'How attacks work, why they work, and how to write software that holds. Defence only, from the basics to hard cases.', subject: 'Software Engineering', level: 'Intermediate' },
    { title: 'Platform Zero: Tools and teamwork', slug: 'platform-zero-work', desc: 'Your computer, the terminal, git, debugging, testing and review: the parts of the job nobody examines you on.', subject: 'Software Engineering', level: 'Beginner' },
    { title: 'Platform Zero: Working with AI', slug: 'platform-zero-pair', desc: 'Get good work out of AI assistants, check what comes back, and keep learning yourself.', subject: 'Software Engineering', level: 'Beginner' },
    { title: 'Platform Zero: Senior work', slug: 'platform-zero-lead', desc: 'Decide what to build, choose between designs, lead a piece of work and make others better.', subject: 'Software Engineering', level: 'Advanced' },
    { title: 'Platform Zero: Algorithms', slug: 'platform-zero-dsa', desc: 'Every pattern coding interviews use, found from the slow answer up, with pictures you can step through.', subject: 'Interview Preparation', level: 'Intermediate' },
    { title: 'Platform Zero: System design', slug: 'platform-zero-sys', desc: 'How services stay up and stay fast, then nine full designs worked through as in an interview.', subject: 'Interview Preparation', level: 'Advanced' },
    { title: 'Platform Zero: Interviews', slug: 'platform-zero-hire', desc: 'Every round of a web developer\'s interviews, with the coding in JavaScript.', subject: 'Interview Preparation', level: 'Intermediate' },
    { title: 'Platform Zero: AI engineering', slug: 'platform-zero-ai', desc: 'From tokens to retrieval, evals and agents you can trust with real work.', subject: 'Special Topics', level: 'Intermediate' },
    { title: 'Platform Zero: Machine learning', slug: 'platform-zero-ml', desc: 'How machines learn from data, built by hand from a straight line to a small transformer.', subject: 'Special Topics', level: 'Intermediate' },
    { title: 'Platform Zero: Forward deployed', slug: 'platform-zero-fde', desc: 'Engineering inside a customer\'s world: discovery, messy data, brittle integrations and adoption.', subject: 'Special Topics', level: 'Intermediate' },
    { title: 'Platform Zero: Quant', slug: 'platform-zero-quant', desc: 'Probability, statistics, markets and risk, worked by hand and proved by simulation.', subject: 'Special Topics', level: 'Advanced' },
  ];

  for (const subj of platformZeroCourses) {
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
        isBasic: false,
        level: subj.level,
        subject: subj.subject,
        teaserUrl: 'https://www.youtube.com/watch?v=Fxj0qydni_E',
      },
    });
    await prisma.module.deleteMany({ where: { courseId: course.id } });
    const mod = await prisma.module.create({
      data: { id: crypto.randomUUID(), courseId: course.id, title: 'Module 1: Platform Zero', orderIndex: 1 },
    });
    await prisma.lesson.create({
      data: {
        id: crypto.randomUUID(),
        moduleId: mod.id,
        title: 'Open in Platform Zero',
        videoUrl: null,
        content: '<p>This course runs in the Platform Zero interactive environment. Open it to start learning.</p>',
        orderIndex: 1,
        isFreePreview: true,
      },
    });
    console.log(`[SEED] Platform Zero course: ${subj.title}`);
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
      create: { id: crypto.randomUUID(), ...asset },
    });
  }
  console.log(`[SEED] ${systemAssets.length} system assets seeded`);

  console.log('[SEED] Database seeding complete!');
}

main()
  .catch((e) => { console.error('[SEED ERROR]', e.message); process.exit(1); })
  .finally(() => prisma.$disconnect());
