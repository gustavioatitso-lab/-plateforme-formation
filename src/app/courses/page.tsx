import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function CoursesPage() {
  const courses = await prisma.course.findMany({
    where: { status: "published" },
    include: {
      modules: {
        include: { lessons: true },
      },
      quizzes: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-8">Nos formations</h1>

      {courses.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <p className="text-lg">Aucune formation disponible pour le moment.</p>
          <p className="mt-2">Revenez bientôt !</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => {
            const totalLessons = course.modules.reduce(
              (acc, m) => acc + m.lessons.length,
              0
            );
            return (
              <Link
                key={course.id}
                href={`/courses/${course.slug}`}
                className="bg-white rounded-xl shadow-sm border overflow-hidden hover:shadow-md transition"
              >
                <div className="h-48 bg-gradient-to-br from-grenat-400 to-grenat-600 flex items-center justify-center">
                  <span className="text-5xl">📚</span>
                </div>
                <div className="p-6">
                  <h2 className="text-xl font-semibold mb-2">{course.title}</h2>
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                    {course.description || "Pas de description"}
                  </p>
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <span>{course.modules.length} modules</span>
                    <span>{totalLessons} enseignements</span>
                    <span>{course.quizzes.length} quiz</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
