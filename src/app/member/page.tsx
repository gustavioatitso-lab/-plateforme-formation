"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import Link from "next/link";

type MemberStats = {
  enrolledCourses: {
    id: string;
    title: string;
    slug: string;
    totalLessons: number;
    totalModules: number;
    totalQuizzes: number;
    enrolledAt: string;
  }[];
  recentAttempts: {
    id: string;
    quizTitle: string;
    score: number;
    percentage: number;
    passed: boolean;
    date: string;
  }[];
  certificates: {
    id: string;
    courseName: string;
    number: string;
    issuedAt: string;
  }[];
  totalEnrolled: number;
  totalCertificates: number;
  totalAttempts: number;
};

export default function MemberDashboard() {
  const { data: session } = useSession();
  const [stats, setStats] = useState<MemberStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/member/stats")
      .then((res) => res.json())
      .then(setStats)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold">
          Bonjour, {session?.user?.name} 👋
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          Continuez votre apprentissage là où vous en étiez.
        </p>
      </div>

      {/* Résumé */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-xl border p-5 text-center">
          <p className="text-3xl font-bold text-grenat-700">
            {loading ? "—" : stats?.totalEnrolled ?? 0}
          </p>
          <p className="text-sm text-gray-500 mt-1">Formations suivies</p>
        </div>
        <div className="bg-white rounded-xl border p-5 text-center">
          <p className="text-3xl font-bold text-amber-500">
            {loading ? "—" : stats?.totalAttempts ?? 0}
          </p>
          <p className="text-sm text-gray-500 mt-1">Quiz passés</p>
        </div>
        <div className="bg-white rounded-xl border p-5 text-center">
          <p className="text-3xl font-bold text-emerald-500">
            {loading ? "—" : stats?.totalCertificates ?? 0}
          </p>
          <p className="text-sm text-gray-500 mt-1">Certificats obtenus</p>
        </div>
      </div>

      {/* Mes formations en cours */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Mes formations</h2>
          <Link href="/courses" className="text-sm text-grenat-700 hover:underline">
            Voir toutes →
          </Link>
        </div>

        {loading ? (
          <div className="grid md:grid-cols-2 gap-4">
            {[1, 2].map((i) => (
              <div key={i} className="bg-white rounded-xl border p-6 animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-3" />
                <div className="h-3 bg-gray-200 rounded w-1/3" />
              </div>
            ))}
          </div>
        ) : !stats?.enrolledCourses.length ? (
          <div className="bg-white rounded-xl border p-12 text-center text-gray-500">
            <p className="text-4xl mb-3">📚</p>
            <p className="text-lg mb-2">Pas encore de formation en cours</p>
            <Link
              href="/courses"
              className="inline-block mt-3 bg-grenat-700 text-white px-6 py-2 rounded-lg hover:bg-grenat-800 text-sm"
            >
              Explorer les formations
            </Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {stats.enrolledCourses.map((course) => (
              <Link
                key={course.id}
                href={`/courses/${course.slug}`}
                className="bg-white rounded-xl border p-6 hover:shadow-md transition block"
              >
                <h3 className="font-semibold mb-2">{course.title}</h3>
                <div className="flex gap-4 text-xs text-gray-500">
                  <span>{course.totalModules} modules</span>
                  <span>{course.totalLessons} enseignements</span>
                  <span>{course.totalQuizzes} quiz</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Derniers résultats */}
      {stats?.recentAttempts && stats.recentAttempts.length > 0 && (
        <div className="mb-8">
          <h2 className="text-lg font-semibold mb-4">Mes derniers résultats</h2>
          <div className="bg-white rounded-xl border overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-left">
                <tr>
                  <th className="px-4 py-3 font-medium">Quiz</th>
                  <th className="px-4 py-3 font-medium">Score</th>
                  <th className="px-4 py-3 font-medium">Statut</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentAttempts.map((a) => (
                  <tr key={a.id} className="border-t hover:bg-gray-50">
                    <td className="px-4 py-3">{a.quizTitle}</td>
                    <td className="px-4 py-3 font-medium">{a.percentage}%</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        a.passed ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                      }`}>
                        {a.passed ? "Réussi" : "Échoué"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-500">
                      {new Date(a.date).toLocaleDateString("fr-FR")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Certificats */}
      {stats?.certificates && stats.certificates.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold mb-4">Mes certificats</h2>
          <div className="space-y-3">
            {stats.certificates.map((cert) => (
              <div key={cert.id} className="bg-white rounded-xl border p-4 flex items-center justify-between">
                <div>
                  <p className="font-medium">{cert.courseName}</p>
                  <p className="text-xs text-gray-500">N° {cert.number}</p>
                </div>
                <Link
                  href={`/api/certificates/${cert.id}/download`}
                  className="text-sm bg-emerald-500 text-white px-4 py-2 rounded-lg hover:bg-emerald-600"
                >
                  Télécharger PDF
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
