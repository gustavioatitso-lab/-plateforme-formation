import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/certificates/[id]/verify - Vérification publique
export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  // Chercher par numéro de certificat ou par ID
  const certificate = await prisma.certificate.findFirst({
    where: {
      OR: [{ certificateNumber: id }, { id }],
    },
    include: {
      user: { select: { name: true, email: true } },
      course: { select: { title: true } },
    },
  });

  if (!certificate) {
    return NextResponse.json(
      { valid: false, message: "Certificat non trouvé" },
      { status: 404 }
    );
  }

  return NextResponse.json({
    valid: certificate.status === "issued",
    certificate: {
      number: certificate.certificateNumber,
      studentName: certificate.user.name,
      courseName: certificate.course.title,
      issuedAt: certificate.issuedAt,
      status: certificate.status,
    },
  });
}
