import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

// POST /api/quizzes/[id]/submit - Soumettre les réponses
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
  const { attemptId, answers } = await req.json();

  // answers = [{ questionId: string, answerId: string }]

  if (!attemptId || !answers || !Array.isArray(answers)) {
    return NextResponse.json({ error: "Données invalides" }, { status: 400 });
  }

  // Vérifier la tentative
  const attempt = await prisma.attempt.findUnique({ where: { id: attemptId } });
  if (!attempt || attempt.userId !== userId || attempt.quizId !== id) {
    return NextResponse.json({ error: "Tentative invalide" }, { status: 403 });
  }

  if (attempt.completedAt) {
    return NextResponse.json({ error: "Tentative déjà soumise" }, { status: 400 });
  }

  // Récupérer le quiz avec les bonnes réponses
  const quiz = await prisma.quiz.findUnique({
    where: { id },
    include: {
      questions: {
        include: { answers: true },
      },
    },
  });

  if (!quiz) {
    return NextResponse.json({ error: "Quiz non trouvé" }, { status: 404 });
  }

  let totalPoints = 0;
  let earnedPoints = 0;

  // Pour chaque question du quiz
  const attemptAnswersData = [];

  for (const question of quiz.questions) {
    totalPoints += question.points;
    const userAnswer = answers.find((a: any) => a.questionId === question.id);

    if (userAnswer) {
      // Vérifier si la réponse est correcte
      const correctAnswer = question.answers.find((a) => a.isCorrect);
      const isCorrect = correctAnswer?.id === userAnswer.answerId;

      if (isCorrect) {
        earnedPoints += question.points;
      }

      attemptAnswersData.push({
        attemptId,
        questionId: question.id,
        answerId: userAnswer.answerId,
        isCorrect,
        points: isCorrect ? question.points : 0,
      });
    } else {
      attemptAnswersData.push({
        attemptId,
        questionId: question.id,
        isCorrect: false,
        points: 0,
      });
    }
  }

  // Calculer le pourcentage
  const percentage = totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 0;
  const passed = percentage >= quiz.passingScore;

  // Enregistrer les réponses
  await prisma.attemptAnswer.createMany({ data: attemptAnswersData });

  // Mettre à jour la tentative
  const updatedAttempt = await prisma.attempt.update({
    where: { id: attemptId },
    data: {
      score: earnedPoints,
      percentage,
      passed,
      completedAt: new Date(),
    },
  });

  return NextResponse.json({
    attempt: updatedAttempt,
    result: {
      score: earnedPoints,
      totalPoints,
      percentage,
      passed,
      passingScore: quiz.passingScore,
    },
  });
}
