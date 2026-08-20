import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/api-utils";

export async function GET() {
  try {
    const { error, session } = await requireAdmin();
    if (error) return error;

    const lessons = await prisma.lesson.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        module: {
          select: {
            id: true,
            title: true,
            course: { select: { id: true, title: true, slug: true } },
          },
        },
      },
    });

    return NextResponse.json(lessons);
  } catch (error) {
    console.error("Error fetching lessons:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { error, session } = await requireAdmin();
    if (error) return error;

    const body = await req.json();
    const { moduleId, title, description, videoUrl, duration, order, status } =
      body;

    if (!moduleId || !title) {
      return NextResponse.json(
        { error: "Le moduleId et le titre sont requis" },
        { status: 400 }
      );
    }

    const moduleExists = await prisma.module.findUnique({
      where: { id: moduleId },
    });
    if (!moduleExists) {
      return NextResponse.json(
        { error: "Module non trouvé" },
        { status: 404 }
      );
    }

    const lesson = await prisma.lesson.create({
      data: {
        moduleId,
        title,
        description: description || null,
        videoUrl: videoUrl || null,
        duration: duration || null,
        order: order || 0,
        status: status || "draft",
      },
      include: {
        module: {
          select: {
            id: true,
            title: true,
            course: { select: { id: true, title: true, slug: true } },
          },
        },
      },
    });

    return NextResponse.json(lesson, { status: 201 });
  } catch (error) {
    console.error("Error creating lesson:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const { error, session } = await requireAdmin();
    if (error) return error;

    const body = await req.json();
    const {
      id,
      moduleId,
      title,
      description,
      videoUrl,
      duration,
      order,
      status,
    } = body;

    if (!id) {
      return NextResponse.json(
        { error: "L'ID de l'enseignement est requis" },
        { status: 400 }
      );
    }

    const existing = await prisma.lesson.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Enseignement non trouvé" },
        { status: 404 }
      );
    }

    const data: Record<string, unknown> = {};
    if (moduleId) data.moduleId = moduleId;
    if (title) data.title = title;
    if (description !== undefined) data.description = description;
    if (videoUrl !== undefined) data.videoUrl = videoUrl;
    if (duration !== undefined) data.duration = duration;
    if (order !== undefined) data.order = order;
    if (status) data.status = status;

    const lesson = await prisma.lesson.update({
      where: { id },
      data,
      include: {
        module: {
          select: {
            id: true,
            title: true,
            course: { select: { id: true, title: true, slug: true } },
          },
        },
      },
    });

    return NextResponse.json(lesson);
  } catch (error) {
    console.error("Error updating lesson:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
