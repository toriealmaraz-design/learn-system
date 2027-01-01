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
      { title: 'Lesson 1: How the Internet Works', url: 'https://www.youtube.com/watch?v=WGR0AFFaxwE', content: 'Networks, clients, and servers. Reference: roadmap.sh Internet Fundamentals; NexusLearn replicates with its own diagrams and examples.', duration: '15 min' },
      { title: 'Lesson 2: What is HTTP?', url: 'https://www.youtube.com/watch?v=y2kg3MOk1sY', content: 'Requests, responses, methods, and status codes. Reference: roadmap.sh Internet Fundamentals; replicated with our own examples.', duration: '20 min' },
      { title: 'Lesson 3: Domain Names and URLs', url: 'https://www.youtube.com/watch?v=rtnPIb6Dszk', content: 'Domains, TLDs, and subdomains. Reference: roadmap.sh; replicated with our own examples.', duration: '20 min' },
      { title: 'Lesson 4: Hosting and Deployment', url: 'https://www.youtube.com/watch?v=4qWKKjkr_wE', content: 'Static vs dynamic hosting. Reference: roadmap.sh; replicated with our own examples.', duration: '12 min' },
      { title: 'Lesson 5: DNS and How It Works', url: 'https://www.youtube.com/watch?v=LNI4WtLvkRk', content: 'Resolvers, records, caching, and TTL. Reference: roadmap.sh; replicated with our own examples.', duration: '96 min' },
      { title: 'Lesson 6: What Browsers Do', url: 'https://www.youtube.com/watch?v=qa6yUlkc6wA', content: 'Fetch, render, run JavaScript, DevTools. Reference: roadmap.sh; replicated with our own examples.', duration: '30 min' },
    ],
    'digital-literacy': [
      { title: 'Lesson 1: Using the Web Safely', url: 'https://www.youtube.com/watch?v=_LElWqXi7Ag', content: 'Search, privacy, and passwords. Reference: roadmap.sh HTML/Internet; replicated with our own examples.', duration: '5 min' },
      { title: 'Lesson 2: Reading a Web Page', url: 'https://www.youtube.com/watch?v=ZNltc2suY3k', content: 'Headings, links, and images. Reference: roadmap.sh HTML pack; replicated with our own examples.', duration: '15 min' },
      { title: 'Lesson 3: Creating a Simple Page', url: 'https://www.youtube.com/watch?v=8fCQ_ZuL2TY', content: 'Basic HTML tags. Reference: roadmap.sh HTML pack; replicated with our own examples.', duration: '128 min' },
      { title: 'Lesson 4: Images and Media', url: 'https://www.youtube.com/watch?v=f4B0q2oOLbs', content: 'Alt text and captions. Reference: roadmap.sh; replicated with our own examples.', duration: '13 min' },
      { title: 'Lesson 5: Forms and Input', url: 'https://www.youtube.com/watch?v=V4wU7uU-s3w', content: 'Labels and validation. Reference: roadmap.sh; replicated with our own examples.', duration: '4 min' },
      { title: 'Lesson 6: Staying Organized Online', url: 'https://www.youtube.com/watch?v=uPdYt5YABnU', content: 'Bookmarks, files, and folders. Reference: roadmap.sh; replicated with our own examples.', duration: '16 min' },
    ],
    'intro-to-ai': [
      { title: 'Lesson 1: What is AI?', url: 'https://www.youtube.com/watch?v=V5SlozGUnLA', content: 'What AI is and how it helps learning. Reference: roadmap.sh AI Agents; replicated with our own demos.', duration: '15 min' },
      { title: 'Lesson 2: How AI Helps Learning', url: 'https://www.youtube.com/watch?v=tchN4xa4pfg', content: 'AI tools for students. Reference: roadmap.sh; replicated with our own demos.', duration: '30 min' },
      { title: 'Lesson 3: Using AI Responsibly', url: 'https://www.youtube.com/watch?v=VGFpV3Qj4as', content: 'Fair and safe use. Reference: roadmap.sh; replicated with our own demos.', duration: '60 min' },
      { title: 'Lesson 4: AI in Daily Life', url: 'https://www.youtube.com/watch?v=Yq0QkCxoTHM', content: 'Examples around us. Reference: roadmap.sh; replicated with our own demos.', duration: '10 min' },
      { title: 'Lesson 5: Simple AI Demos', url: 'https://www.youtube.com/watch?v=QkT3pJoz-IQ', content: 'Hands-on demos. Reference: roadmap.sh; replicated with our own demos.', duration: '10 min' },
      { title: 'Lesson 6: Your AI Learning Plan', url: 'https://www.youtube.com/watch?v=Al-o4eQyFYc', content: 'Next steps. Reference: roadmap.sh; replicated with our own demos.', duration: '65 min' },
    ],
    'coding-fundamentals-kids': [
      { title: 'Lesson 1: What is Coding?', url: 'https://www.youtube.com/watch?v=g1J4181W8ss', content: 'Instructions for computers. Reference: roadmap.sh JavaScript Foundations; replicated with our own examples.', duration: '3 min' },
      { title: 'Lesson 2: Values and Variables', url: 'https://www.youtube.com/watch?v=_j4Lj-BT00g', content: 'Names for data. Reference: roadmap.sh; replicated with our own examples.', duration: '4 min' },
      { title: 'Lesson 3: Making Decisions', url: 'https://www.youtube.com/watch?v=4XYiESFU3Jo', content: 'If/else in plain words. Reference: roadmap.sh; replicated with our own examples.', duration: '10 min' },
      { title: 'Lesson 4: Loops', url: 'https://www.youtube.com/watch?v=hxeLsf5arBg', content: 'Repeating steps. Reference: roadmap.sh; replicated with our own examples.', duration: '3 min' },
      { title: 'Lesson 5: Functions', url: 'https://www.youtube.com/watch?v=THOEQ5soVpY', content: 'Reusable blocks. Reference: roadmap.sh; replicated with our own examples.', duration: '3 min' },
      { title: 'Lesson 6: Build a Small Project', url: 'https://www.youtube.com/watch?v=m8DXAsyaMK0', content: 'Put it together. Reference: roadmap.sh; replicated with our own examples.', duration: '60 min' },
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
        teaserUrl: 'https://www.youtube.com/watch?v=Fxj0qydni_E',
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


  // ── Games: 20 games × 4 bands × 20 levels ───────────────────────
  // Each game has 20 levels per band. Difficulty escalates by band and by
  // level within the band (1 = easiest, 20 = hardest).
  const BANDS = ['EP', 'UP', 'JHS', 'NSHS'];

  // Each def returns { prompt, config } for a given band + level.
  const GAME_DEFS = [
    {
      slug: 'word-builder', title: 'Word Builder', subject: 'ENGLISH',
      description: 'Drag letters to build words. Spelling and word construction.',
      levels: (band, level) => ({
        prompt: `Build words. Target length ~${Math.min(3 + Math.floor((level - 1) / 3), 8)} letters.`,
        config: JSON.stringify({
          targetLength: Math.min(3 + Math.floor((level - 1) / 3), 8),
          rounds: Math.min(6 + level, 15),
          allowHints: level <= 8,
          timeLimitSec: level >= 15 ? 20 : null,
          difficulty: level <= 6 ? 'easy' : level <= 14 ? 'medium' : 'hard',
        }),
      }),
    },
    {
      slug: 'reading-comprehension', title: 'Reading Comprehension', subject: 'ENGLISH',
      description: 'Read a short passage and answer questions about it.',
      levels: (band, level) => ({
        prompt: `Read passage ${level} and answer the questions.`,
        config: JSON.stringify({
          passageWords: 40 + level * 12,
          questionCount: Math.min(3 + Math.floor(level / 3), 8),
          allowHints: level <= 6,
          difficulty: level <= 6 ? 'easy' : level <= 14 ? 'medium' : 'hard',
        }),
      }),
    },
    {
      slug: 'number-crunch', title: 'Number Crunch', subject: 'MATH',
      description: 'Timed mental arithmetic.',
      levels: (band, level) => ({
        prompt: 'Solve as many sums as you can in the time limit.',
        config: JSON.stringify({
          opCount: 10 + Math.floor(level / 2),
          maxAddend: 10 + level * 4,
          timeLimitSec: Math.max(15, 60 - level * 2),
          allowHints: false,
          difficulty: level <= 6 ? 'easy' : level <= 14 ? 'medium' : 'hard',
        }),
      }),
    },
    {
      slug: 'fraction-pizza', title: 'Fraction Pizza', subject: 'MATH',
      description: 'Visual fractions using a pizza model.',
      levels: (band, level) => ({
        prompt: 'Identify/shade the fraction shown.',
        config: JSON.stringify({
          denominatorMax: 2 + Math.floor(level / 3),
          requireEquivalent: level >= 10,
          timeLimitSec: level >= 15 ? 30 : null,
          difficulty: level <= 6 ? 'easy' : level <= 14 ? 'medium' : 'hard',
        }),
      }),
    },
    {
      slug: 'shape-sorter', title: 'Shape Sorter', subject: 'MATH',
      description: 'Sort and identify shapes and their properties.',
      levels: (band, level) => ({
        prompt: 'Classify the shapes by their properties.',
        config: JSON.stringify({
          shapeCount: 6 + Math.floor(level / 2),
          include3D: level >= 12,
          difficulty: level <= 6 ? 'easy' : level <= 14 ? 'medium' : 'hard',
        }),
      }),
    },
    {
      slug: 'math-maze', title: 'Math Maze', subject: 'MATH',
      description: 'Solve problems to find the path through the maze.',
      levels: (band, level) => ({
        prompt: 'Solve each step to move through the maze.',
        config: JSON.stringify({
          cellCount: 9 + level * 2,
          allowDiv: level >= 8,
          difficulty: level <= 6 ? 'easy' : level <= 14 ? 'medium' : 'hard',
        }),
      }),
    },
    {
      slug: 'states-of-matter', title: 'States of Matter', subject: 'SCIENCE',
      description: 'Classify matter as solid, liquid, or gas.',
      levels: (band, level) => ({
        prompt: 'Classify each item by state of matter.',
        config: JSON.stringify({
          itemCount: 6 + Math.floor(level / 2),
          includePlasma: level >= 18,
          timeLimitSec: level >= 15 ? 30 : null,
          difficulty: level <= 6 ? 'easy' : level <= 14 ? 'medium' : 'hard',
        }),
      }),
    },
    {
      slug: 'solar-system-explorer', title: 'Solar System Explorer', subject: 'SCIENCE',
      description: 'Planets and facts about our solar system.',
      levels: (band, level) => ({
        prompt: 'Answer questions about the solar system.',
        config: JSON.stringify({
          planetCount: 8 + Math.floor(level / 4),
          includeDwarfPlanets: level >= 12,
          questionCount: Math.min(3 + Math.floor(level / 3), 8),
          difficulty: level <= 6 ? 'easy' : level <= 14 ? 'medium' : 'hard',
        }),
      }),
    },
    {
      slug: 'plant-growth-lab', title: 'Plant Growth Lab', subject: 'SCIENCE',
      description: 'Change variables (water/light) and observe growth.',
      levels: (band, level) => ({
        prompt: 'Run the experiment and answer the questions.',
        config: JSON.stringify({
          variables: ['water', 'light'],
          trialCount: 3 + Math.floor(level / 3),
          includeSoilType: level >= 10,
          difficulty: level <= 6 ? 'easy' : level <= 14 ? 'medium' : 'hard',
        }),
      }),
    },
    {
      slug: 'simple-experiments', title: 'Simple Experiments', subject: 'SCIENCE',
      description: 'Put experiment steps in the correct order.',
      levels: (band, level) => ({
        prompt: 'Put the steps of the experiment in order.',
        config: JSON.stringify({
          stepCount: 4 + Math.floor(level / 2),
          includeVariables: level >= 10,
          difficulty: level <= 6 ? 'easy' : level <= 14 ? 'medium' : 'hard',
        }),
      }),
    },
    {
      slug: 'typing-race', title: 'Typing Race', subject: 'COMPUTER_SKILLS',
      description: 'Type the passage as fast and accurately as you can.',
      levels: (band, level) => ({
        prompt: 'Type the shown text before time runs out.',
        config: JSON.stringify({
          wordCount: 15 + level * 3,
          timeLimitSec: Math.max(20, 90 - level * 3),
          requireAccuracy: level >= 8,
          difficulty: level <= 6 ? 'easy' : level <= 14 ? 'medium' : 'hard',
        }),
      }),
    },
    {
      slug: 'file-sorter', title: 'File Sorter', subject: 'COMPUTER_SKILLS',
      description: 'Drag files into the correct folders.',
      levels: (band, level) => ({
        prompt: 'Sort each file into the correct folder.',
        config: JSON.stringify({
          fileCount: 6 + level,
          folderCount: 3,
          includeHiddenFiles: level >= 12,
          difficulty: level <= 6 ? 'easy' : level <= 14 ? 'medium' : 'hard',
        }),
      }),
    },
    {
      slug: 'safe-internet-adventure', title: 'Safe Internet Adventure', subject: 'DIGITAL_LITERACY',
      description: 'Make safe choices online.',
      levels: (band, level) => ({
        prompt: 'Choose the safest option in each scenario.',
        config: JSON.stringify({
          scenarioCount: 5 + Math.floor(level / 2),
          includeScamScenarios: level >= 8,
          difficulty: level <= 6 ? 'easy' : level <= 14 ? 'medium' : 'hard',
        }),
      }),
    },
    {
      slug: 'search-challenge', title: 'Search Challenge', subject: 'DIGITAL_LITERACY',
      description: 'Find reliable answers using good search skills.',
      levels: (band, level) => ({
        prompt: 'Find the answer using the best search terms.',
        config: JSON.stringify({
          questionCount: 5 + Math.floor(level / 3),
          allowHints: level <= 6,
          difficulty: level <= 6 ? 'easy' : level <= 14 ? 'medium' : 'hard',
        }),
      }),
    },
    {
      slug: 'ai-or-not', title: 'AI or Not?', subject: 'ARTIFICIAL_INTELLIGENCE',
      description: 'Classify whether something is AI or not.',
      levels: (band, level) => ({
        prompt: 'Decide if each example is AI or not.',
        config: JSON.stringify({
          itemCount: 8 + Math.floor(level / 2),
          includeEdgeCases: level >= 10,
          difficulty: level <= 6 ? 'easy' : level <= 14 ? 'medium' : 'hard',
        }),
      }),
    },
    {
      slug: 'train-a-pet', title: 'Train a Pet', subject: 'ARTIFICIAL_INTELLIGENCE',
      description: 'Learn how training and feedback work (simple ML idea).',
      levels: (band, level) => ({
        prompt: 'Adjust the training to improve the result.',
        config: JSON.stringify({
          rounds: 5 + Math.floor(level / 3),
          includeNoise: level >= 12,
          difficulty: level <= 6 ? 'easy' : level <= 14 ? 'medium' : 'hard',
        }),
      }),
    },
    {
      slug: 'prompt-builder', title: 'Prompt Builder', subject: 'ARTIFICIAL_INTELLIGENCE',
      description: 'Write better prompts for AI tools.',
      levels: (band, level) => ({
        prompt: 'Choose the best prompt for the task.',
        config: JSON.stringify({
          taskCount: 5 + Math.floor(level / 3),
          includeConstraints: level >= 8,
          difficulty: level <= 6 ? 'easy' : level <= 14 ? 'medium' : 'hard',
        }),
      }),
    },
    {
      slug: 'block-code', title: 'Block Code', subject: 'CODING',
      description: 'Build programs with drag-and-drop blocks.',
      levels: (band, level) => ({
        prompt: 'Arrange the blocks to reach the goal.',
        config: JSON.stringify({
          blockCount: 4 + Math.floor(level / 2),
          allowLoops: level >= 6,
          allowConditionals: level >= 12,
          difficulty: level <= 6 ? 'easy' : level <= 14 ? 'medium' : 'hard',
        }),
      }),
    },
    {
      slug: 'sequence-the-robot', title: 'Sequence the Robot', subject: 'CODING',
      description: 'Order commands so the robot completes the task.',
      levels: (band, level) => ({
        prompt: 'Put the commands in the right order.',
        config: JSON.stringify({
          commandCount: 4 + Math.floor(level / 2),
          includeLoops: level >= 8,
          difficulty: level <= 6 ? 'easy' : level <= 14 ? 'medium' : 'hard',
        }),
      }),
    },
    {
      slug: 'bug-hunt', title: 'Bug Hunt', subject: 'CODING',
      description: 'Find and fix the error in the code.',
      levels: (band, level) => ({
        prompt: 'Find the bug and fix it.',
        config: JSON.stringify({
          codeLength: 6 + level,
          bugs: level <= 5 ? 1 : 2,
          hintLevel: level <= 4 ? 'none' : level <= 10 ? 'light' : 'full',
          difficulty: level <= 6 ? 'easy' : level <= 14 ? 'medium' : 'hard',
        }),
      }),
    },
  ];

  let gameCount = 0;
  let levelCount = 0;
  for (const def of GAME_DEFS) {
    const game = await prisma.game.upsert({
      where: { slug: def.slug },
      update: {},
      create: {
        id: crypto.randomUUID(),
        slug: def.slug,
        title: def.title,
        description: def.description,
        subject: def.subject,
      },
    });
    gameCount += 1;

    for (const band of BANDS) {
      for (let level = 1; level <= 20; level += 1) {
        const lvl = def.levels(band, level);
        await prisma.gameLevel.upsert({
          where: { gameId_band_level: { gameId: game.id, band, level } },
          update: {},
          create: {
            id: crypto.randomUUID(),
            gameId: game.id,
            band,
            level,
            difficulty: level <= 6 ? 'easy' : level <= 14 ? 'medium' : 'hard',
            config: lvl.config || '{}',
            prompt: lvl.prompt || `Level ${level}`,
            orderIndex: level,
          },
        });
        levelCount += 1;
      }
    }
  }
  console.log(`[SEED] ${gameCount} games and ${levelCount} game levels seeded`);

  console.log('[SEED] Database seeding complete!');
}

main()
  .catch((e) => {
    console.error('[SEED ERROR]', e.message);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
