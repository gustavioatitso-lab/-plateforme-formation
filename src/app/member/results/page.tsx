"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Attempt = {
  id: string;
  score: number;
  percentage: number;
  passed: boolean;
  completedAt: string;
  quiz: {
    id: string;
    title: string;
    course: { title: string } | null;
  };
};

export default function MemberResultsPage() {
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/member/results")
      .then((res) => res.json())
      .then((data) => setAttempts(data.attempts || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Mes résultats</h1>

      {loading ? (
        <div className="bg-white rounded-xl border p-6 animate-pulse">
          <div className="h-5 bg-gray-200 rounded w-1/3 mb-3" />
          <div className="h-5 bg-gray-200 rounded w-1/2" />
        </div>
      ) : attempts.length === 0 ? (
        <div className="bg-white rounded-xl border p-16 text-center text-gray-500">
          <p className="text-5xl mb-4">📝</p>
          <p className="text-lg mb-2">Aucun résultat pour le moment</p>
          <p className="text-sm mb-4">Passez un quiz pour voir vos résultats ici.</p>
          <Link
            href="/courses"
            className="inline-block bg-grenat-700 text-white px-6 py-2 rounded-lg hover:bg-grenat-800 text-sm"
          >
            Explorer les formations
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-xl border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left">
              <tr>
                <th className="px-4 py-3 font-medium">Quiz</th>
                <th className="px-4 py-3 font-medium">Formation</th>
                <th className="px-4 py-3 font-medium">Score</th>
                <th className="px-4 py-3 font-medium">Statut</th>
                <th className="px-4 py-3 font-medium">Date</th>
              </tr>
            </thead>
            <tbody>
              {attempts.map((a) => (
                <tr key={a.id} className="border-t hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{a.quiz.title}</td>
                  <td className="px-4 py-3 text-gray-500">{a.quiz.course?.title || "—"}</td>
                  <td className="px-4 py-3">
                    <span className={`font-semibold ${
                      a.percentage >= 70 ? "text-green-600" : a.percentage >= 50 ? "text-amber-600" : "text-red-600"
                    }`}>
                      {a.percentage}%
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      a.passed ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                    }`}>
                      {a.passed ? "Réussi" : "Échoué"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500">
                    {new Date(a.completedAt).toLocaleDateString("fr-FR")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
