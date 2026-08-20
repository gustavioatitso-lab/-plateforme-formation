import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

// POST /api/member/enrollments/[courseId] - S'inscrire à un cours
export async function POST(
  req: Request,
  { params }: { params: Promise<{ courseId: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const { courseId } = await params;
  const userId = (session.user as any).id;

  // Vérifier que le cours existe et est publié
  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course || course.status !== "published") {
    return NextResponse.json({ error: "Formation non trouvée" }, { status: 404 });
  }

  // Vérifier si déjà inscrit
  const existing = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId, courseId } },
  });

  if (existing) {
    return NextResponse.json({ enrollment: existing });
  }

  // Créer l'inscription
  const enrollment = await prisma.enrollment.create({
    data: { userId, courseId },
  });

  return NextResponse.json({ enrollment }, { status: 201 });
}
