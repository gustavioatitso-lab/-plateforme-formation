import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

// POST /api/member/lessons/done - Marquer un enseignement comme terminé
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const userId = (session.user as any).id;
  const { lessonId } = await req.json();

  if (!lessonId) {
    return NextResponse.json({ error: "lessonId requis" }, { status: 400 });
  }

  // Vérifier que l'enseignement existe
  const lesson = await prisma.lesson.findUnique({ where: { id: lessonId } });
  if (!lesson) {
    return NextResponse.json({ error: "Enseignement non trouvé" }, { status: 404 });
  }

  // Marquer comme terminé (upsert)
  const lessonDone = await prisma.lessonDone.upsert({
    where: { userId_lessonId: { userId, lessonId } },
    update: { done: true },
    create: { userId, lessonId, done: true },
  });

  return NextResponse.json({ lessonDone });
}

// GET /api/member/lessons/done - Récupérer les enseignements terminés pour une formation
export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const userId = (session.user as any).id;
  const { searchParams } = new URL(req.url);
  const courseId = searchParams.get("courseId");

  if (!courseId) {
    return NextResponse.json({ error: "courseId requis" }, { status: 400 });
  }

  // Récupérer tous les IDs des enseignements de la formation
  const course = await prisma.course.findUnique({
    where: { id: courseId },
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

  if (!course) {
    return NextResponse.json({ error: "Formation non trouvée" }, { status: 404 });
  }

  const allLessonIds = course.modules.flatMap((m) => m.lessons.map((l) => l.id));

  // Récupérer les enseignements terminés par l'utilisateur
  const completedLessons = await prisma.lessonDone.findMany({
    where: {
      userId,
      lessonId: { in: allLessonIds },
      done: true,
    },
    select: { lessonId: true },
  });

  const completedIds = completedLessons.map((l) => l.lessonId);

  return NextResponse.json({
    total: allLessonIds.length,
    completed: completedIds.length,
    completedIds,
    allCompleted: completedIds.length >= allLessonIds.length,
  });
}
