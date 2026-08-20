import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Début du seeding...");

  // Nettoyer la base
  await prisma.attemptAnswer.deleteMany();
  await prisma.attempt.deleteMany();
  await prisma.answer.deleteMany();
  await prisma.question.deleteMany();
  await prisma.quiz.deleteMany();
  await prisma.lessonDone.deleteMany();
  await prisma.lesson.deleteMany();
  await prisma.module.deleteMany();
  await prisma.certificate.deleteMany();
  await prisma.enrollment.deleteMany();
  await prisma.course.deleteMany();
  await prisma.user.deleteMany();

  // ===== UTILISATEURS =====
  const adminPassword = await bcrypt.hash("Admin123!", 12);
  const userPassword = await bcrypt.hash("Membre123!", 12);

  const admin = await prisma.user.create({
    data: {
      name: "Administrateur",
      email: "admin@plateforme.com",
      password: adminPassword,
      role: "admin",
      status: "active",
    },
  });

  const membre1 = await prisma.user.create({
    data: {
      name: "Jean Dupont",
      email: "jean@example.com",
      password: userPassword,
      role: "membre",
      status: "active",
    },
  });

  const membre2 = await prisma.user.create({
    data: {
      name: "Marie Martin",
      email: "marie@example.com",
      password: userPassword,
      role: "membre",
      status: "active",
    },
  });

  console.log("✅ Utilisateurs créés");

  // ===== FORMATION 1 : Le Baptême =====
  const courseBapteme = await prisma.course.create({
    data: {
      title: "Le Baptême",
      slug: "le-bapteme",
      description: "Découvrez la signification profonde du baptême, son importance dans la vie du croyant et comment préparer cette étape de foi.",
      status: "published",
    },
  });

  const moduleBapteme1 = await prisma.module.create({
    data: {
      courseId: courseBapteme.id,
      title: "Fondements bibliques du baptême",
      description: "Les base scripturaires du baptême",
      order: 1,
    },
  });

  await prisma.lesson.create({
    data: {
      moduleId: moduleBapteme1.id,
      title: "Le baptême dans la Bible",
      description: "Étude des passages clés sur le baptême dans l'Ancien et le Nouveau Testament.",
      videoUrl: "https://www.youtube.com/embed/W6NZfD5FjAo",
      duration: 600,
      order: 1,
      status: "published",
    },
  });

  await prisma.lesson.create({
    data: {
      moduleId: moduleBapteme1.id,
      title: "Le baptême de Jésus",
      description: "Comprendre l'exemple de Jésus au Jourdain et sa signification pour nous.",
      videoUrl: "https://www.youtube.com/embed/W6NZfD5FjAo",
      duration: 900,
      order: 2,
      status: "published",
    },
  });

  const moduleBapteme2 = await prisma.module.create({
    data: {
      courseId: courseBapteme.id,
      title: "Préparer son baptême",
      description: "Les étapes pratiques pour vivre son baptême",
      order: 2,
    },
  });

  await prisma.lesson.create({
    data: {
      moduleId: moduleBapteme2.id,
      title: "Confesser sa foi",
      description: "Ce que signifie personnellement accepter Jésus-Christ comme Sauveur.",
      videoUrl: "https://www.youtube.com/embed/W6NZfD5FjAo",
      duration: 720,
      order: 1,
      status: "published",
    },
  });

  // Quiz Baptême
  const quizBapteme = await prisma.quiz.create({
    data: {
      courseId: courseBapteme.id,
      title: "Quiz - Le Baptême",
      description: "Testez vos connaissances sur le baptême",
      passingScore: 70,
      duration: 15,
      status: "published",
    },
  });

  const q1 = await prisma.question.create({
    data: {
      quizId: quizBapteme.id,
      question: "Dans quel fleuve Jean a-t-il baptisé Jésus ?",
      type: "qcm",
      points: 1,
      order: 1,
    },
  });

  await prisma.answer.create({ data: { questionId: q1.id, answer: "Le Nil", isCorrect: false } });
  await prisma.answer.create({ data: { questionId: q1.id, answer: "Le Jourdain", isCorrect: true } });
  await prisma.answer.create({ data: { questionId: q1.id, answer: "L'Euphrate", isCorrect: false } });

  const q2 = await prisma.question.create({
    data: {
      quizId: quizBapteme.id,
      question: "Quelle est la signification du baptême ?",
      type: "qcm",
      points: 1,
      order: 2,
    },
  });

  await prisma.answer.create({ data: { questionId: q2.id, answer: "Un rite social", isCorrect: false } });
  await prisma.answer.create({ data: { questionId: q2.id, answer: "La mort et la résurrection avec Christ", isCorrect: true } });
  await prisma.answer.create({ data: { questionId: q2.id, answer: "Une simple tradition", isCorrect: false } });

  const q3 = await prisma.question.create({
    data: {
      quizId: quizBapteme.id,
      question: "Selon Actes 2:38, que doit-on faire pour recevoir le pardon ?",
      type: "qcm",
      points: 1,
      order: 3,
    },
  });

  await prisma.answer.create({ data: { questionId: q3.id, answer: "Donner de l'argent", isCorrect: false } });
  await prisma.answer.create({ data: { questionId: q3.id, answer: "Se repentir et être baptisé", isCorrect: true } });
  await prisma.answer.create({ data: { questionId: q3.id, answer: "Jeûner 40 jours", isCorrect: false } });

  console.log("✅ Formation Le Baptême créée");

  // ===== FORMATION 2 : Maturité Spirituelle =====
  const courseMaturite = await prisma.course.create({
    data: {
      title: "Maturité Spirituelle",
      slug: "maturite-spirituelle",
      description: "Grandir dans la foi pour atteindre une maturité spirituelle durable à travers la prière, l'étude biblique et la vie en communauté.",
      status: "published",
    },
  });

  const moduleMaturite1 = await prisma.module.create({
    data: {
      courseId: courseMaturite.id,
      title: "Les fondements de la foi",
      description: "Les bases essentielles pour croître spirituellement",
      order: 1,
    },
  });

  await prisma.lesson.create({
    data: {
      moduleId: moduleMaturite1.id,
      title: "Connaître Dieu personnellement",
      description: "Comment développer une relation intime avec Dieu au-delà de la religion.",
      videoUrl: "https://www.youtube.com/embed/UB1O30fR-EE",
      duration: 480,
      order: 1,
      status: "published",
    },
  });

  const moduleMaturite2 = await prisma.module.create({
    data: {
      courseId: courseMaturite.id,
      title: "Les disciplines spirituelles",
      description: "Pratiques essentielles pour croître dans la foi",
      order: 2,
    },
  });

  await prisma.lesson.create({
    data: {
      moduleId: moduleMaturite2.id,
      title: "La prière de chaque jour",
      description: "Développer une vie de prière authentique et régulière.",
      videoUrl: "https://www.youtube.com/embed/UB1O30fR-EE",
      duration: 600,
      order: 1,
      status: "published",
    },
  });

  console.log("✅ Formation Maturité Spirituelle créée");

  // ===== FORMATION 3 : Guérison Intérieure =====
  const courseGuerrisson = await prisma.course.create({
    data: {
      title: "Guérison Intérieure",
      slug: "guerisson-interieure",
      description: "Découvrez comment Dieu peut guérir les blessures du cœur, libérer des blessures passées et restaurer la paix intérieure.",
      status: "draft",
    },
  });

  console.log("✅ Formation Guérison Intérieure créée (brouillon)");

  // ===== INSCRIPTIONS =====
  await prisma.enrollment.create({
    data: { userId: membre1.id, courseId: courseBapteme.id },
  });

  await prisma.enrollment.create({
    data: { userId: membre1.id, courseId: courseMaturite.id },
  });

  console.log("✅ Inscriptions créées");

  console.log("\n🎉 Seeding terminé !");
  console.log("\n📋 Comptes de test :");
  console.log("   Admin   : admin@plateforme.com / Admin123!");
  console.log("   Membre1 : jean@example.com / Membre123!");
  console.log("   Membre2 : marie@example.com / Membre123!");
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
