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

    const existing = await prisma.module.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Module non trouvé" },
        { status: 404 }
      );
    }

    await prisma.module.delete({ where: { id } });

    return NextResponse.json({ message: "Module supprimé" });
  } catch (error) {
    console.error("Error deleting module:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
