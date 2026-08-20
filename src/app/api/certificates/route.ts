import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";
import {
  generateCertificateNumber,
  generateCertificatePDF,
  saveCertificatePDF,
} from "@/lib/certificate";

// POST /api/certificates - Générer un certificat
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const userId = (session.user as any).id;
  const { courseId } = await req.json();

  if (!courseId) {
    return NextResponse.json({ error: "courseId requis" }, { status: 400 });
  }

  // Vérifier que l'utilisateur est inscrit
  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId, courseId } },
  });

  if (!enrollment) {
    return NextResponse.json({ error: "Non inscrit à cette formation" }, { status: 403 });
  }

  // Vérifier si un certificat existe déjà
  const existing = await prisma.certificate.findUnique({
    where: { userId_courseId: { userId, courseId } },
  });

  if (existing) {
    return NextResponse.json({ certificate: existing });
  }

  // Vérifier que le membre a réussi tous les quiz du cours
  const course = await prisma.course.findUnique({
    where: { id: courseId },
    include: { quizzes: { where: { status: "published" } } },
  });

  if (!course) {
    return NextResponse.json({ error: "Formation non trouvée" }, { status: 404 });
  }

  // Vérifier les quiz réussis
  if (course.quizzes.length > 0) {
    for (const quiz of course.quizzes) {
      const bestAttempt = await prisma.attempt.findFirst({
        where: { userId, quizId: quiz.id, passed: true },
        orderBy: { percentage: "desc" },
      });
      if (!bestAttempt) {
        return NextResponse.json(
          { error: `Vous devez réussir le quiz "${quiz.title}" pour obtenir le certificat` },
          { status: 403 }
        );
      }
    }
  }

  // Récupérer le meilleur score
  const bestAttempt = await prisma.attempt.findFirst({
    where: { userId, quiz: { courseId } },
    orderBy: { percentage: "desc" },
  });

  // Générer le certificat
  const certificateNumber = generateCertificateNumber();
  const verificationUrl = `${process.env.NEXTAUTH_URL}/verify/${certificateNumber}`;

  const pdfBuffer = await generateCertificatePDF({
    studentName: session.user.name || "Étudiant",
    courseName: course.title,
    certificateNumber,
    issuedAt: new Date(),
    score: bestAttempt?.percentage,
    verificationUrl,
  });

  const pdfPath = saveCertificatePDF(pdfBuffer, certificateNumber);

  const certificate = await prisma.certificate.create({
    data: {
      userId,
      courseId,
      certificateNumber,
      pdfPath,
      status: "issued",
    },
  });

  return NextResponse.json({ certificate }, { status: 201 });
}

// GET /api/certificates - Mes certificats
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const userId = (session.user as any).id;

  const certificates = await prisma.certificate.findMany({
    where: { userId },
    include: {
      course: { select: { id: true, title: true, slug: true } },
    },
    orderBy: { issuedAt: "desc" },
  });

  return NextResponse.json({ certificates });
}
