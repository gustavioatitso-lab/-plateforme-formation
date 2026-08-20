"use client";

import { useEffect, useState } from "react";
import Modal, { ConfirmDelete } from "@/components/Modal";

interface Attempt {
  id: string;
  score: number;
  percentage: number;
  passed: boolean;
  createdAt: string;
  user?: { name: string };
  quiz?: { title: string };
}

export default function AdminAttemptsPage() {
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [loading, setLoading] = useState(true);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletingAttempt, setDeletingAttempt] = useState<Attempt | null>(null);

  const fetchAttempts = async () => {
    try {
      const res = await fetch("/api/admin/attempts");
      if (!res.ok) throw new Error("Failed to fetch attempts");
      const data = await res.json();
      setAttempts(data);
    } catch (error) {
      console.error("Failed to fetch attempts:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAttempts(); }, []);

  const handleDelete = async () => {
    if (!deletingAttempt) return;
    try {
      const res = await fetch(`/api/admin/attempts/${deletingAttempt.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete attempt");
      setAttempts((prev) => prev.filter((a) => a.id !== deletingAttempt.id));
    } catch (error) {
      console.error("Failed to delete attempt:", error);
    } finally {
      setShowDeleteModal(false);
      setDeletingAttempt(null);
    }
  };

  const passBadge = (passed: boolean) =>
    passed ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700";

  const percentageColor = (pct: number) => {
    if (pct > 70) return "text-green-600";
    if (pct > 50) return "text-yellow-600";
    return "text-red-600";
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-grenat-700" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Gestion des tentatives</h1>
        <p className="text-sm text-gray-500 mt-1">Suivez les tentatives et scores des utilisateurs.</p>
      </div>

      {attempts.length === 0 ? (
        <div className="bg-white rounded-lg border p-12 text-center">
          <p className="text-gray-500">Aucune tentative trouvée.</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg border overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b bg-gray-50">
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Utilisateur</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Quiz</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Score</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Pourcentage</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Résultat</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Date</th>
                <th className="text-right px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody>
              {attempts.map((attempt) => (
                <tr key={attempt.id} className="border-b hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">{attempt.user?.name ?? "-"}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{attempt.quiz?.title ?? "-"}</td>
                  <td className="px-6 py-4 text-sm text-gray-700 font-medium">{attempt.score}</td>
                  <td className="px-6 py-4">
                    <span className={`text-sm font-semibold ${percentageColor(attempt.percentage)}`}>
                      {attempt.percentage}%
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${passBadge(attempt.passed)}`}>
                      {attempt.passed ? "Réussi" : "Échoué"}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">{new Date(attempt.createdAt).toLocaleDateString()}</td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => { setDeletingAttempt(attempt); setShowDeleteModal(true); }}
                      className="px-3 py-1 text-xs font-medium text-red-600 hover:text-red-800 hover:bg-red-50 rounded transition-colors"
                    >
                      Supprimer
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal isOpen={showDeleteModal} onClose={() => setShowDeleteModal(false)} title="Supprimer la tentative">
        <ConfirmDelete
          onConfirm={handleDelete}
          onCancel={() => setShowDeleteModal(false)}
          label={`tentative de ${deletingAttempt?.user?.name ?? ""}`}
        />
      </Modal>
    </div>
  );
}
