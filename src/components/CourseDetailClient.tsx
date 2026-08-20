"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState, useEffect, useCallback } from "react";
import Link from "next/link";

type CourseData = {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  modules: {
    id: string;
    title: string;
    description: string | null;
    order: number;
    lessons: {
      id: string;
      title: string;
      description: string | null;
      videoUrl: string | null;
      duration: number | null;
      order: number;
      status: string;
    }[];
  }[];
  quizzes: {
    id: string;
    title: string;
    description: string | null;
    passingScore: number;
    duration: number | null;
  }[];
};

export default function CourseDetailClient({ course }: { course: CourseData }) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [enrolling, setEnrolling] = useState(false);
  const [enrolled, setEnrolled] = useState(false);
  const [enrollError, setEnrollError] = useState("");
  const [openVideo, setOpenVideo] = useState<string | null>(null);
  const [completedLessons, setCompletedLessons] = useState<string[]>([]);
  const [allLessonsCompleted, setAllLessonsCompleted] = useState(false);
  const [markingLesson, setMarkingLesson] = useState<string | null>(null);

  const isMember = !!(session?.user as any)?.role;

  const fetchCompletionStatus = useCallback(async () => {
    if (!isMember) return;
    try {
      const res = await fetch(`/api/member/lessons/done?courseId=${course.id}`);
      if (res.ok) {
        const data = await res.json();
        setCompletedLessons(data.completedIds);
        setAllLessonsCompleted(data.allCompleted);
      }
    } catch (error) {
      console.error("Failed to fetch completion status:", error);
    }
  }, [course.id, isMember]);

  useEffect(() => {
    fetchCompletionStatus();
  }, [fetchCompletionStatus]);

  async function handleEnroll() {
    setEnrolling(true);
    setEnrollError("");
    try {
      const res = await fetch(`/api/member/enrollments/${course.id}`, {
        method: "POST",
      });
      if (res.ok) {
        setEnrolled(true);
        router.push("/member/courses");
      } else {
        const data = await res.json();
        setEnrollError(data.error || "Erreur lors de l'inscription");
      }
    } catch {
      setEnrollError("Erreur réseau");
    } finally {
      setEnrolling(false);
    }
  }

  async function markLessonDone(lessonId: string) {
    setMarkingLesson(lessonId);
    try {
      const res = await fetch("/api/member/lessons/done", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonId }),
      });
      if (res.ok) {
        setCompletedLessons((prev) => [...prev, lessonId]);
        // Re-vérifier si tous les enseignements sont terminés
        fetchCompletionStatus();
      }
    } catch (error) {
      console.error("Failed to mark lesson as done:", error);
    } finally {
      setMarkingLesson(null);
    }
  }

  const totalLessons = course.modules.reduce(
    (acc, m) => acc + m.lessons.filter((l) => l.status === "published").length,
    0
  );

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <Link href="/courses" className="text-grenat-700 hover:underline text-sm mb-4 inline-block">
        &larr; Retour aux formations
      </Link>

      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-4">{course.title}</h1>
        {course.description && (
          <p className="text-gray-600 text-lg">{course.description}</p>
        )}
      </div>

      {/* Progression */}
      {isMember && (
        <div className="bg-white border rounded-xl p-4 mb-8">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">Votre progression</span>
            <span className="text-sm text-gray-500">
              {completedLessons.length} / {totalLessons} enseignements terminés
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-green-500 h-2 rounded-full transition-all"
              style={{ width: `${totalLessons > 0 ? (completedLessons.length / totalLessons) * 100 : 0}%` }}
            />
          </div>
        </div>
      )}

      {/* Modules & Enseignements */}
      <div className="space-y-6 mb-8">
        <h2 className="text-2xl font-semibold">Contenu de la formation</h2>
        {course.modules.length === 0 ? (
          <p className="text-gray-500">Aucun module pour le moment.</p>
        ) : (
          <div className="space-y-4">
            {course.modules
              .sort((a, b) => a.order - b.order)
              .map((mod, i) => (
                <div key={mod.id} className="bg-white border rounded-xl p-6">
                  <h3 className="text-lg font-semibold mb-3">
                    Module {i + 1} : {mod.title}
                  </h3>
                  {mod.description && (
                    <p className="text-gray-600 text-sm mb-3">{mod.description}</p>
                  )}
                  {mod.lessons.length > 0 && (
                    <ul className="space-y-2">
                      {mod.lessons
                        .filter((l) => l.status === "published")
                        .sort((a, b) => a.order - b.order)
                        .map((lesson) => {
                          const isCompleted = completedLessons.includes(lesson.id);
                          return (
                            <li key={lesson.id} className="flex items-start gap-3">
                              <div className="flex-1">
                                <button
                                  onClick={() =>
                                    setOpenVideo(openVideo === lesson.id ? null : lesson.id)
                                  }
                                  className="flex items-center gap-3 text-sm text-gray-700 hover:text-grenat-700 w-full text-left py-1"
                                >
                                  <span className={isCompleted ? "text-green-500" : "text-grenat-500"}>
                                    {isCompleted ? "✓" : openVideo === lesson.id ? "▶" : "○"}
                                  </span>
                                  <span className={isCompleted ? "line-through text-gray-400" : ""}>
                                    {lesson.title}
                                  </span>
                                  {lesson.duration && (
                                    <span className="text-gray-400">
                                      ({Math.ceil(lesson.duration / 60)} min)
                                    </span>
                                  )}
                                </button>
                                {openVideo === lesson.id && lesson.videoUrl && (
                                  <div className="mt-3 ml-6">
                                    <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-gray-100">
                                      <iframe
                                        src={lesson.videoUrl}
                                        className="absolute inset-0 w-full h-full"
                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                        allowFullScreen
                                      />
                                    </div>
                                    {lesson.description && (
                                      <p className="text-sm text-gray-500 mt-2">{lesson.description}</p>
                                    )}
                                    {isMember && !isCompleted && (
                                      <button
                                        onClick={() => markLessonDone(lesson.id)}
                                        disabled={markingLesson === lesson.id}
                                        className="mt-3 bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 text-sm disabled:opacity-50"
                                      >
                                        {markingLesson === lesson.id ? "Marquage..." : "Marquer comme terminé"}
                                      </button>
                                    )}
                                  </div>
                                )}
                              </div>
                            </li>
                          );
                        })}
                    </ul>
                  )}
                </div>
              ))}
          </div>
        )}
      </div>

      {/* Quiz */}
      {course.quizzes.length > 0 && (
        <div className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">Évaluations</h2>
          <div className="space-y-3">
            {course.quizzes.map((quiz) => (
              <div key={quiz.id} className="bg-white border rounded-xl p-4 flex items-center justify-between">
                <div>
                  <h3 className="font-medium">{quiz.title}</h3>
                  {quiz.description && (
                    <p className="text-sm text-gray-600">{quiz.description}</p>
                  )}
                  {!allLessonsCompleted && isMember && (
                    <p className="text-xs text-amber-600 mt-1">
                      Terminez tous les enseignements pour débloquer ce quiz
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-gray-500">
                    Score min: {quiz.passingScore}%
                    {quiz.duration && ` • ${quiz.duration} min`}
                  </span>
                  {isMember && (
                    <Link
                      href={`/member/quizzes/${quiz.id}`}
                      className={`px-4 py-2 rounded-lg text-sm ${
                        allLessonsCompleted
                          ? "bg-amber-500 text-white hover:bg-amber-600"
                          : "bg-gray-300 text-gray-500 cursor-not-allowed"
                      }`}
                      onClick={(e) => {
                        if (!allLessonsCompleted) {
                          e.preventDefault();
                        }
                      }}
                    >
                      {allLessonsCompleted ? "Passer le quiz" : "🔒 Verrouillé"}
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CTA Inscription */}
      <div className="mt-10 text-center">
        {status === "unauthenticated" && (
          <div>
            <p className="text-gray-500 mb-3">Connectez-vous pour accéder aux formations</p>
            <Link
              href="/register"
              className="inline-block bg-grenat-700 text-white px-8 py-3 rounded-lg font-semibold hover:bg-grenat-800"
            >
              S&apos;inscrire pour accéder
            </Link>
          </div>
        )}
        {isMember && !enrolled && (
          <div>
            {enrollError && (
              <p className="text-red-500 text-sm mb-3">{enrollError}</p>
            )}
            <button
              onClick={handleEnroll}
              disabled={enrolling}
              className="bg-grenat-700 text-white px-8 py-3 rounded-lg font-semibold hover:bg-grenat-800 disabled:opacity-50"
            >
              {enrolling ? "Inscription..." : "S'inscrire à cette formation"}
            </button>
          </div>
        )}
        {enrolled && (
          <p className="text-green-600 font-medium">
            ✅ Inscrit ! Rendez-vous dans &quot;Mes formations&quot;.
          </p>
        )}
      </div>
    </div>
  );
}
