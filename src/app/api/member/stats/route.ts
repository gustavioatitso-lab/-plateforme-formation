import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const userId = (session.user as any).id;

  const [enrollments, attempts, certificates] = await Promise.all([
    prisma.enrollment.findMany({
      where: { userId },
      include: {
        course: {
          include: {
            modules: { include: { lessons: true } },
            quizzes: { where: { status: "published" } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.attempt.findMany({
      where: { userId, completedAt: { not: null } },
      include: { quiz: { select: { title: true } } },
      orderBy: { completedAt: "desc" },
      take: 5,
    }),
    prisma.certificate.findMany({
      where: { userId },
      include: { course: { select: { title: true } } },
      orderBy: { issuedAt: "desc" },
    }),
  ]);

  // Calculer la progression pour chaque cours
  const coursesWithProgress = enrollments.map((e) => {
    const totalLessons = e.course.modules.reduce(
      (acc, m) => acc + m.lessons.length,
      0
    );
    return {
      id: e.course.id,
      title: e.course.title,
      slug: e.course.slug,
      thumbnail: e.course.thumbnail,
      totalLessons,
      totalModules: e.course.modules.length,
      totalQuizzes: e.course.quizzes.length,
      enrolledAt: e.createdAt,
    };
  });

  return NextResponse.json({
    enrolledCourses: coursesWithProgress,
    recentAttempts: attempts.map((a) => ({
      id: a.id,
      quizTitle: a.quiz.title,
      score: a.score,
      percentage: a.percentage,
      passed: a.passed,
      date: a.completedAt,
    })),
    certificates: certificates.map((c) => ({
      id: c.id,
      courseName: c.course.title,
      number: c.certificateNumber,
      issuedAt: c.issuedAt,
    })),
    totalEnrolled: enrollments.length,
    totalCertificates: certificates.length,
    totalAttempts: attempts.length,
  });
}
