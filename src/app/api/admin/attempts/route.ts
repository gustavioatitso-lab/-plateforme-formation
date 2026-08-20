import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/api-utils";

export async function GET() {
  try {
    const { error, session } = await requireAdmin();
    if (error) return error;

    const attempts = await prisma.attempt.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { id: true, name: true, email: true } },
        quiz: { select: { id: true, title: true } },
      },
    });

    return NextResponse.json(attempts);
  } catch (error) {
    console.error("Error fetching attempts:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
