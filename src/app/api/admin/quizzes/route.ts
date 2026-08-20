import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/api-utils";

export async function GET() {
  try {
    const { error, session } = await requireAdmin();
    if (error) return error;

    const quizzes = await prisma.quiz.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        course: { select: { id: true, title: true, slug: true } },
        _count: { select: { questions: true, attempts: true } },
      },
    });

    return NextResponse.json(quizzes);
  } catch (error) {
    console.error("Error fetching quizzes:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { error, session } = await requireAdmin();
    if (error) return error;

    const body = await req.json();
    const { courseId, title, description, passingScore, duration, status } =
      body;

    if (!title) {
      return NextResponse.json(
        { error: "Le titre est requis" },
        { status: 400 }
      );
    }

    if (courseId) {
      const course = await prisma.course.findUnique({
        where: { id: courseId },
      });
      if (!course) {
        return NextResponse.json(
          { error: "Cours non trouvé" },
          { status: 404 }
        );
      }
    }

    const quiz = await prisma.quiz.create({
      data: {
        courseId: courseId || null,
        title,
        description: description || null,
        passingScore: passingScore || 70,
        duration: duration || null,
        status: status || "draft",
      },
      include: {
        course: { select: { id: true, title: true, slug: true } },
      },
    });

    return NextResponse.json(quiz, { status: 201 });
  } catch (error) {
    console.error("Error creating quiz:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const { error, session } = await requireAdmin();
    if (error) return error;

    const body = await req.json();
    const { id, courseId, title, description, passingScore, duration, status } =
      body;

    if (!id) {
      return NextResponse.json(
        { error: "L'ID du quiz est requis" },
        { status: 400 }
      );
    }

    const existing = await prisma.quiz.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Quiz non trouvé" },
        { status: 404 }
      );
    }

    const data: Record<string, unknown> = {};
    if (courseId !== undefined) data.courseId = courseId || null;
    if (title) data.title = title;
    if (description !== undefined) data.description = description;
    if (passingScore !== undefined) data.passingScore = passingScore;
    if (duration !== undefined) data.duration = duration;
    if (status) data.status = status;

    const quiz = await prisma.quiz.update({
      where: { id },
      data,
      include: {
        course: { select: { id: true, title: true, slug: true } },
      },
    });

    return NextResponse.json(quiz);
  } catch (error) {
    console.error("Error updating quiz:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
