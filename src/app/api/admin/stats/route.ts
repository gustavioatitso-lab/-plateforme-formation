import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/api-utils";

export async function GET() {
  try {
    const { error, session } = await requireAdmin();
    if (error) return error;

    const [users, courses, quizzes, certificates, attempts] =
      await Promise.all([
        prisma.user.count(),
        prisma.course.count(),
        prisma.quiz.count(),
        prisma.certificate.count(),
        prisma.attempt.count(),
      ]);

    return NextResponse.json({
      users,
      courses,
      quizzes,
      certificates,
      attempts,
    });
  } catch (error) {
    console.error("Error fetching stats:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
