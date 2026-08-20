import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import CourseDetailClient from "@/components/CourseDetailClient";

export const dynamic = "force-dynamic";

export default async function CourseDetailPage({ params }: PageProps<"/courses/[slug]">) {
  const { slug } = await params;

  const course = await prisma.course.findUnique({
    where: { slug },
    include: {
      modules: {
        include: { lessons: true },
        orderBy: { order: "asc" },
      },
      quizzes: {
        where: { status: "published" },
      },
    },
  });

  if (!course) notFound();

  return <CourseDetailClient course={course as any} />;
}
