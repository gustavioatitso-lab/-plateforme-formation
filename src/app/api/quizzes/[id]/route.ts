import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

// GET /api/quizzes/[id] - Récupérer un quiz avec ses questions (sans les bonnes réponses)
export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const { id } = await params;

  const quiz = await prisma.quiz.findUnique({
    where: { id },
    include: {
      questions: {
        include: {
          answers: {
            select: { id: true, answer: true },
          },
        },
        orderBy: { order: "asc" },
      },
      course: { select: { id: true, title: true, slug: true } },
    },
  });

  if (!quiz) {
    return NextResponse.json({ error: "Quiz non trouvé" }, { status: 404 });
  }

  return NextResponse.json({ quiz });
}
