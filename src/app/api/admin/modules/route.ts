import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/api-utils";

export async function GET() {
  try {
    const { error, session } = await requireAdmin();
    if (error) return error;

    const modules = await prisma.module.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        course: { select: { id: true, title: true, slug: true } },
        _count: { select: { lessons: true } },
      },
    });

    return NextResponse.json(modules);
  } catch (error) {
    console.error("Error fetching modules:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { error, session } = await requireAdmin();
    if (error) return error;

    const body = await req.json();
    const { courseId, title, description, order } = body;

    if (!courseId || !title) {
      return NextResponse.json(
        { error: "Le courseId et le titre sont requis" },
        { status: 400 }
      );
    }

    const course = await prisma.course.findUnique({ where: { id: courseId } });
    if (!course) {
      return NextResponse.json(
        { error: "Cours non trouvé" },
        { status: 404 }
      );
    }

    const module = await prisma.module.create({
      data: {
        courseId,
        title,
        description: description || null,
        order: order || 0,
      },
      include: {
        course: { select: { id: true, title: true, slug: true } },
      },
    });

    return NextResponse.json(module, { status: 201 });
  } catch (error) {
    console.error("Error creating module:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const { error, session } = await requireAdmin();
    if (error) return error;

    const body = await req.json();
    const { id, courseId, title, description, order } = body;

    if (!id) {
      return NextResponse.json(
        { error: "L'ID du module est requis" },
        { status: 400 }
      );
    }

    const existing = await prisma.module.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Module non trouvé" },
        { status: 404 }
      );
    }

    const data: Record<string, unknown> = {};
    if (courseId) data.courseId = courseId;
    if (title) data.title = title;
    if (description !== undefined) data.description = description;
    if (order !== undefined) data.order = order;

    const module = await prisma.module.update({
      where: { id },
      data,
      include: {
        course: { select: { id: true, title: true, slug: true } },
      },
    });

    return NextResponse.json(module);
  } catch (error) {
    console.error("Error updating module:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
