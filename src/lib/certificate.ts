import PDFDocument from "pdfkit";
import QRCode from "qrcode";
import { v4 as uuidv4 } from "uuid";
import fs from "fs";
import path from "path";

interface CertificateData {
  studentName: string;
  courseName: string;
  certificateNumber: string;
  issuedAt: Date;
  score?: number;
  verificationUrl: string;
}

export function generateCertificateNumber(): string {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const unique = uuidv4().split("-")[0].toUpperCase();
  return `CDG-${year}${month}-${unique}`;
}

export async function generateCertificatePDF(data: CertificateData): Promise<Buffer> {
  return new Promise(async (resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: "A4",
        layout: "landscape",
        margins: { top: 50, bottom: 50, left: 50, right: 50 },
      });

      const chunks: Buffer[] = [];
      doc.on("data", (chunk: Buffer) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);

      // Fond décoratif
      doc.rect(20, 20, doc.page.width - 40, doc.page.height - 40).lineWidth(3).stroke("#830005");
      doc.rect(30, 30, doc.page.width - 60, doc.page.height - 60).lineWidth(1).stroke("#830005");

      // Logo
      const logoPath = path.join(process.cwd(), "public", "logo_cdg.png");
      if (fs.existsSync(logoPath)) {
        doc.image(logoPath, doc.page.width / 2 - 30, 55, { width: 60, height: 60 });
      }

      // Titre
      doc.fontSize(32).font("Helvetica-Bold").fillColor("#1F2937").text("CERTIFICAT", 0, 125, { align: "center" });
      doc.fontSize(14).font("Helvetica").fillColor("#6B7280").text("CITÉ DE GLOIRE — FORMATION BIBLIQUE", 0, 162, { align: "center" });

      // Ligne décorative
      doc.moveTo(doc.page.width / 2 - 100, 185).lineTo(doc.page.width / 2 + 100, 185).lineWidth(2).stroke("#830005");

      // Texte principal
      doc.fontSize(14).font("Helvetica").fillColor("#374151");
      doc.text("Ce certificat est délivré à", 0, 210, { align: "center" });

      // Nom de l'étudiant
      doc.fontSize(28).font("Helvetica-Bold").fillColor("#830005");
      doc.text(data.studentName, 0, 240, { align: "center" });

      // Formation
      doc.fontSize(14).font("Helvetica").fillColor("#374151");
      doc.text("pour avoir complété avec succès la formation", 0, 285, { align: "center" });
      doc.fontSize(20).font("Helvetica-Bold").fillColor("#1F2937");
      doc.text(data.courseName, 0, 310, { align: "center" });

      // Score
      if (data.score !== undefined) {
        doc.fontSize(12).font("Helvetica").fillColor("#6B7280");
        doc.text(`Score obtenu : ${data.score}%`, 0, 345, { align: "center" });
      }

      // Numéro du certificat
      doc.fontSize(10).font("Helvetica").fillColor("#9CA3AF");
      doc.text(`N° ${data.certificateNumber}`, 0, 375, { align: "center" });
      doc.text(
        `Délivré le ${data.issuedAt.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}`,
        0,
        390,
        { align: "center" }
      );

      // QR Code de vérification
      try {
        const qrDataUrl = await QRCode.toDataURL(data.verificationUrl, {
          width: 100,
          margin: 1,
        });
        const qrBuffer = Buffer.from(qrDataUrl.split(",")[1], "base64");
        doc.image(qrBuffer, doc.page.width / 2 - 50, 410, { width: 100, height: 100 });
        doc.fontSize(8).fillColor("#9CA3AF").text("Scanner pour vérifier", 0, 515, { align: "center" });
      } catch {
        // QR code optionnel
      }

      // Signature zone
      doc.fontSize(10).font("Helvetica").fillColor("#6B7280");
      doc.text("_________________________", 100, 530);
      doc.text("Enseignant", 100, 545, { width: 200, align: "center" });

      doc.text("_________________________", doc.page.width - 300, 530);
      doc.text("Date de délivrance", doc.page.width - 300, 545, { width: 200, align: "center" });

      // Plateforme
      doc.fontSize(8).fillColor("#D1D5DB");
      doc.text("Cité de Gloire — Plateforme de Formation Biblique", 0, doc.page.height - 40, { align: "center" });

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}

export function saveCertificatePDF(buffer: Buffer, certificateNumber: string): string {
  const dir = path.join(process.cwd(), "public", "certificates");
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const filePath = path.join(dir, `${certificateNumber}.pdf`);
  fs.writeFileSync(filePath, buffer);
  return `/certificates/${certificateNumber}.pdf`;
}
