import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/api-utils";

export async function GET() {
  try {
    const { error, session } = await requireAdmin();
    if (error) return error;

    const questions = await prisma.question.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        quiz: { select: { id: true, title: true } },
        answers: true,
      },
    });

    return NextResponse.json(questions);
  } catch (error) {
    console.error("Error fetching questions:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { error, session } = await requireAdmin();
    if (error) return error;

    const body = await req.json();
    const { quizId, question, type, points, order, answers } = body;

    if (!quizId || !question) {
      return NextResponse.json(
        { error: "Le quizId et la question sont requis" },
        { status: 400 }
      );
    }

    const quiz = await prisma.quiz.findUnique({ where: { id: quizId } });
    if (!quiz) {
      return NextResponse.json(
        { error: "Quiz non trouvé" },
        { status: 404 }
      );
    }

    if (!answers || !Array.isArray(answers) || answers.length === 0) {
      return NextResponse.json(
        { error: "Au moins une réponse est requise" },
        { status: 400 }
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      const questionRecord = await tx.question.create({
        data: {
          quizId,
          question,
          type: type || "qcm",
          points: points || 1,
          order: order || 0,
        },
      });

      await tx.answer.createMany({
        data: answers.map(
          (a: { answer: string; isCorrect?: boolean }) => ({
            questionId: questionRecord.id,
            answer: a.answer,
            isCorrect: a.isCorrect || false,
          })
        ),
      });

      return tx.question.findUnique({
        where: { id: questionRecord.id },
        include: { answers: true },
      });
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error("Error creating question:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const { error, session } = await requireAdmin();
    if (error) return error;

    const body = await req.json();
    const { id, quizId, question, type, points, order, answers } = body;

    if (!id) {
      return NextResponse.json(
        { error: "L'ID de la question est requis" },
        { status: 400 }
      );
    }

    const existing = await prisma.question.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Question non trouvée" },
        { status: 404 }
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      const data: Record<string, unknown> = {};
      if (quizId) data.quizId = quizId;
      if (question) data.question = question;
      if (type) data.type = type;
      if (points !== undefined) data.points = points;
      if (order !== undefined) data.order = order;

      await tx.question.update({ where: { id }, data });

      if (answers && Array.isArray(answers)) {
        await tx.answer.deleteMany({ where: { questionId: id } });
        await tx.answer.createMany({
          data: answers.map(
            (a: { id?: string; answer: string; isCorrect?: boolean }) => ({
              questionId: id,
              answer: a.answer,
              isCorrect: a.isCorrect || false,
            })
          ),
        });
      }

      return tx.question.findUnique({
        where: { id },
        include: { answers: true },
      });
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error updating question:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
