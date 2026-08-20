import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

// GET /api/member/enrollments - Mes inscriptions
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const userId = (session.user as any).id;

  const enrollments = await prisma.enrollment.findMany({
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
  });

  // Calculer la progression pour chaque inscription
  const enrollmentsWithProgress = enrollments.map((enrollment) => {
    const totalLessons = enrollment.course.modules.reduce(
      (acc, m) => acc + m.lessons.length,
      0
    );

    return {
      ...enrollment,
      totalLessons,
    };
  });

  return NextResponse.json({ enrollments: enrollmentsWithProgress });
}
