const { PrismaClient } = require('@prisma/client');
const crypto = require('crypto');

const prisma = new PrismaClient();

async function main() {
  const students = await prisma.user.findMany({ where: { role: 'STUDENT' }, select: { id: true } });
  const basicCourses = await prisma.course.findMany({ where: { isBasic: true, status: 'PUBLISHED' }, select: { id: true, title: true } });
  console.log(`[BACKFILL] ${students.length} students, ${basicCourses.length} basic courses`);
  let created = 0;
  for (const s of students) {
    for (const bc of basicCourses) {
      const existing = await prisma.enrollment.findUnique({ where: { studentId_courseId: { studentId: s.id, courseId: bc.id } } });
      if (!existing) {
        await prisma.enrollment.create({
          data: { id: crypto.randomUUID(), studentId: s.id, courseId: bc.id, accessGranted: true, progress: 0 },
        });
        created++;
      }
    }
  }
  console.log(`[BACKFILL] Created ${created} enrollments`);
}

main()
  .catch(e => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());