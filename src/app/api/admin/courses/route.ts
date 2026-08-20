import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/api-utils";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function GET() {
  try {
    const { error, session } = await requireAdmin();
    if (error) return error;

    const courses = await prisma.course.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        _count: {
          select: { modules: true, quizzes: true, enrollments: true },
        },
      },
    });

    return NextResponse.json(courses);
  } catch (error) {
    console.error("Error fetching courses:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { error, session } = await requireAdmin();
    if (error) return error;

    const body = await req.json();
    const { title, description, thumbnail, status } = body;

    if (!title) {
      return NextResponse.json(
        { error: "Le titre est requis" },
        { status: 400 }
      );
    }

    let slug = slugify(title);
    const existing = await prisma.course.findUnique({ where: { slug } });
    if (existing) {
      slug = `${slug}-${Date.now()}`;
    }

    const course = await prisma.course.create({
      data: {
        title,
        slug,
        description: description || null,
        thumbnail: thumbnail || null,
        status: status || "draft",
      },
    });

    return NextResponse.json(course, { status: 201 });
  } catch (error) {
    console.error("Error creating course:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const { error, session } = await requireAdmin();
    if (error) return error;

    const body = await req.json();
    const { id, title, description, thumbnail, status } = body;

    if (!id) {
      return NextResponse.json(
        { error: "L'ID du cours est requis" },
        { status: 400 }
      );
    }

    const existing = await prisma.course.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Cours non trouvé" },
        { status: 404 }
      );
    }

    const data: Record<string, unknown> = {};
    if (title) {
      data.title = title;
      data.slug = slugify(title);
    }
    if (description !== undefined) data.description = description;
    if (thumbnail !== undefined) data.thumbnail = thumbnail;
    if (status) data.status = status;

    const course = await prisma.course.update({
      where: { id },
      data,
    });

    return NextResponse.json(course);
  } catch (error) {
    console.error("Error updating course:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
