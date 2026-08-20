import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

// GET /api/member/results - Récupérer les résultats de l'utilisateur
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const userId = (session.user as any).id;

  const attempts = await prisma.attempt.findMany({
    where: { userId, completedAt: { not: null } },
    include: {
      quiz: {
        select: { id: true, title: true, course: { select: { title: true } } },
      },
    },
    orderBy: { completedAt: "desc" },
  });

  return NextResponse.json({ attempts });
}
