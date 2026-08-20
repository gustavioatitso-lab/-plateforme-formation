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

    const existing = await prisma.attempt.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Tentative non trouvée" },
        { status: 404 }
      );
    }

    await prisma.attempt.delete({ where: { id } });

    return NextResponse.json({ message: "Tentative supprimée" });
  } catch (error) {
    console.error("Error deleting attempt:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
