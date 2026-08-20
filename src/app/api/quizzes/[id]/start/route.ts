import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

// POST /api/quizzes/[id]/start - Démarrer une tentative
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const { id } = await params;
  const userId = (session.user as any).id;

  // Vérifier que le quiz existe
  const quiz = await prisma.quiz.findUnique({ where: { id } });
  if (!quiz) {
    return NextResponse.json({ error: "Quiz non trouvé" }, { status: 404 });
  }

  if (quiz.status !== "published") {
    return NextResponse.json({ error: "Quiz non disponible" }, { status: 403 });
  }

  // Vérifier si l'utilisateur a déjà une tentative en cours
  const activeAttempt = await prisma.attempt.findFirst({
    where: {
      quizId: id,
      userId,
      completedAt: null,
    },
  });

  if (activeAttempt) {
    return NextResponse.json({
      attempt: activeAttempt,
      message: "Reprise de votre tentative en cours",
    });
  }

  // Vérifier que tous les enseignements de la formation sont terminés
  if (quiz.courseId) {
    // Récupérer tous les enseignements de la formation
    const courseWithLessons = await prisma.course.findUnique({
      where: { id: quiz.courseId },
      include: {
        modules: {
          include: {
            lessons: {
              where: { status: "published" },
              select: { id: true },
            },
          },
        },
      },
    });

    if (courseWithLessons) {
      const allLessonIds = courseWithLessons.modules.flatMap((m) => m.lessons.map((l) => l.id));

      if (allLessonIds.length > 0) {
        // Vérifier combien d'enseignements ont été complétés
        const completedLessons = await prisma.lessonDone.findMany({
          where: {
            userId,
            lessonId: { in: allLessonIds },
            done: true,
          },
          select: { lessonId: true },
        });

        if (completedLessons.length < allLessonIds.length) {
          return NextResponse.json(
            {
              error: "Vous devez terminer tous les enseignements de cette formation avant de passer le quiz.",
              completed: completedLessons.length,
              total: allLessonIds.length,
            },
            { status: 403 }
          );
        }
      }
    }
  }

  // Créer une nouvelle tentative
  const attempt = await prisma.attempt.create({
    data: {
      quizId: id,
      userId,
      startedAt: new Date(),
    },
  });

  return NextResponse.json({ attempt });
}
