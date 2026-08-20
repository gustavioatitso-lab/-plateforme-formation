import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/api-utils";

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { error, session } = await requireAdmin();
    if (error) return error;

    const { id } = await params;

    const existing = await prisma.quiz.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Quiz non trouvé" },
        { status: 404 }
      );
    }

    await prisma.quiz.delete({ where: { id } });

    return NextResponse.json({ message: "Quiz supprimé" });
  } catch (error) {
    console.error("Error deleting quiz:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
