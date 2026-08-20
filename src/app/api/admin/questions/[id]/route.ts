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

    const existing = await prisma.question.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Question non trouvée" },
        { status: 404 }
      );
    }

    await prisma.question.delete({ where: { id } });

    return NextResponse.json({ message: "Question supprimée" });
  } catch (error) {
    console.error("Error deleting question:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
