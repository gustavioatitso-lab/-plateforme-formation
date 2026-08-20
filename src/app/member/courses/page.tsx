"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Enrollment = {
  id: string;
  status: string;
  createdAt: string;
  course: {
    id: string;
    title: string;
    slug: string;
    description: string | null;
    modules: {
      id: string;
      lessons: { id: string }[];
    }[];
    quizzes: { id: string }[];
  };
};

export default function MemberCoursesPage() {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/member/enrollments")
      .then((res) => res.json())
      .then((data) => setEnrollments(data.enrollments || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Mes formations</h1>
        <Link href="/courses" className="text-sm text-grenat-700 hover:underline">
          Découvrir d&apos;autres formations →
        </Link>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="bg-white rounded-xl border p-6 animate-pulse">
              <div className="h-5 bg-gray-200 rounded w-1/3 mb-3" />
              <div className="h-3 bg-gray-200 rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : enrollments.length === 0 ? (
        <div className="bg-white rounded-xl border p-16 text-center text-gray-500">
          <p className="text-5xl mb-4">📖</p>
          <p className="text-lg mb-2">Vous n&apos;avez pas encore de formation en cours</p>
          <p className="text-sm mb-4">Inscrivez-vous à une formation pour commencer à apprendre.</p>
          <Link
            href="/courses"
            className="inline-block bg-grenat-700 text-white px-6 py-2 rounded-lg hover:bg-grenat-800"
          >
            Explorer les formations
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {enrollments.map((enrollment) => {
            const totalLessons = enrollment.course.modules.reduce(
              (acc, m) => acc + m.lessons.length,
              0
            );
            const totalModules = enrollment.course.modules.length;
            const totalQuizzes = enrollment.course.quizzes.length;

            return (
              <div key={enrollment.id} className="bg-white rounded-xl border p-6 hover:shadow-md transition">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h2 className="text-lg font-semibold mb-1">{enrollment.course.title}</h2>
                    {enrollment.course.description && (
                      <p className="text-sm text-gray-500 mb-3 line-clamp-2">
                        {enrollment.course.description}
                      </p>
                    )}
                    <div className="flex gap-4 text-xs text-gray-500">
                      <span>📁 {totalModules} modules</span>
                      <span>📝 {totalLessons} enseignements</span>
                      <span>❓ {totalQuizzes} quiz</span>
                    </div>
                  </div>
                  <Link
                    href={`/courses/${enrollment.course.slug}`}
                    className="ml-4 bg-grenat-700 text-white px-4 py-2 rounded-lg hover:bg-grenat-800 text-sm whitespace-nowrap"
                  >
                    Continuer →
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
