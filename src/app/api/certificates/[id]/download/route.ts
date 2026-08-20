import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";
import fs from "fs";
import path from "path";

// GET /api/certificates/[id]/download - Télécharger le PDF
export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const { id } = await params;
  const userId = (session.user as any).id;

  const certificate = await prisma.certificate.findUnique({ where: { id } });
  if (!certificate) {
    return NextResponse.json({ error: "Certificat non trouvé" }, { status: 404 });
  }

  if (certificate.userId !== userId && (session.user as any).role !== "admin") {
    return NextResponse.json({ error: "Non autorisé" }, { status: 403 });
  }

  if (!certificate.pdfPath) {
    return NextResponse.json({ error: "PDF non disponible" }, { status: 404 });
  }

  const filePath = path.join(process.cwd(), "public", certificate.pdfPath);
  if (!fs.existsSync(filePath)) {
    return NextResponse.json({ error: "Fichier non trouvé" }, { status: 404 });
  }

  const fileBuffer = fs.readFileSync(filePath);

  return new NextResponse(fileBuffer, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${certificate.certificateNumber}.pdf"`,
    },
  });
}
