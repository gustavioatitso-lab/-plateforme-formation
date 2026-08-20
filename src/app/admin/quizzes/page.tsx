"use client";

import { useEffect, useState } from "react";
import Modal, { ConfirmDelete } from "@/components/Modal";

interface CourseOption {
  id: string;
  title: string;
}

interface Quiz {
  id: string;
  title: string;
  description?: string;
  passingScore: number;
  duration: number;
  status: string;
  course?: CourseOption;
  courseId: string;
  createdAt: string;
}

const emptyForm = { title: "", description: "", courseId: "", passingScore: 70, duration: 30, status: "draft" };

export default function AdminQuizzesPage() {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [courses, setCourses] = useState<CourseOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingQuiz, setEditingQuiz] = useState<Quiz | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletingQuiz, setDeletingQuiz] = useState<Quiz | null>(null);

  const fetchData = async () => {
    try {
      const [quizRes, courseRes] = await Promise.all([
        fetch("/api/admin/quizzes"),
        fetch("/api/admin/courses"),
      ]);
      if (!quizRes.ok) throw new Error("Failed to fetch quizzes");
      if (!courseRes.ok) throw new Error("Failed to fetch courses");
      const [quizData, courseData] = await Promise.all([quizRes.json(), courseRes.json()]);
      setQuizzes(quizData);
      setCourses(courseData);
    } catch (error) {
      console.error("Failed to fetch data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const openCreate = () => {
    setEditingQuiz(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEdit = (quiz: Quiz) => {
    setEditingQuiz(quiz);
    setForm({
      title: quiz.title,
      description: quiz.description || "",
      courseId: quiz.courseId,
      passingScore: quiz.passingScore,
      duration: quiz.duration,
      status: quiz.status,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingQuiz) {
        const res = await fetch("/api/admin/quizzes", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: editingQuiz.id, ...form }),
        });
        if (!res.ok) throw new Error("Failed to update quiz");
        const course = courses.find((c) => c.id === form.courseId);
        setQuizzes((prev) => prev.map((q) => (q.id === editingQuiz.id ? { ...q, ...form, course } : q)));
      } else {
        const res = await fetch("/api/admin/quizzes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        if (!res.ok) throw new Error("Failed to create quiz");
        const newQuiz = await res.json();
        setQuizzes((prev) => [...prev, newQuiz]);
      }
      setShowModal(false);
    } catch (error) {
      console.error("Failed to save quiz:", error);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingQuiz) return;
    try {
      const res = await fetch(`/api/admin/quizzes/${deletingQuiz.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete quiz");
      setQuizzes((prev) => prev.filter((q) => q.id !== deletingQuiz.id));
    } catch (error) {
      console.error("Failed to delete quiz:", error);
    } finally {
      setShowDeleteModal(false);
      setDeletingQuiz(null);
    }
  };

  const statusBadge = (status: string) => {
    const styles: Record<string, string> = {
      active: "bg-green-100 text-green-700",
      draft: "bg-yellow-100 text-yellow-700",
      archived: "bg-gray-100 text-gray-600",
    };
    return styles[status] || "bg-gray-100 text-gray-700";
  };

  const formatDuration = (minutes: number) => {
    if (minutes < 60) return `${minutes}min`;
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return m > 0 ? `${h}h ${m}min` : `${h}h`;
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
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestion des quiz</h1>
          <p className="text-sm text-gray-500 mt-1">Gérez les quiz liés aux formations.</p>
        </div>
        <button onClick={openCreate} className="px-4 py-2 bg-grenat-700 text-white text-sm font-medium rounded-lg hover:bg-grenat-800 transition-colors">
          + Ajouter
        </button>
      </div>

      {quizzes.length === 0 ? (
        <div className="bg-white rounded-lg border p-12 text-center">
          <p className="text-gray-500">Aucun quiz trouvé.</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg border overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b bg-gray-50">
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Titre</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Formation</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Score min.</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Durée</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Statut</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Date</th>
                <th className="text-right px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody>
              {quizzes.map((quiz) => (
                <tr key={quiz.id} className="border-b hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">{quiz.title}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{quiz.course?.title ?? "-"}</td>
                  <td className="px-6 py-4 text-sm text-gray-700 font-medium">{quiz.passingScore}%</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{formatDuration(quiz.duration)}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${statusBadge(quiz.status)}`}>{quiz.status}</span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">{new Date(quiz.createdAt).toLocaleDateString()}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => openEdit(quiz)} className="px-3 py-1 text-xs font-medium text-grenat-700 hover:text-grenat-800 hover:bg-grenat-50 rounded transition-colors">Modifier</button>
                      <button onClick={() => { setDeletingQuiz(quiz); setShowDeleteModal(true); }} className="px-3 py-1 text-xs font-medium text-red-600 hover:text-red-800 hover:bg-red-50 rounded transition-colors">Supprimer</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editingQuiz ? "Modifier le quiz" : "Ajouter un quiz"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Titre</label>
            <input type="text" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-grenat-500 focus:border-grenat-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-grenat-500 focus:border-grenat-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Formation</label>
            <select required value={form.courseId} onChange={(e) => setForm({ ...form, courseId: e.target.value })} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-grenat-500 focus:border-grenat-500 outline-none">
              <option value="">Sélectionner une formation</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>{c.title}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Score de passage (%)</label>
              <input type="number" required min={0} max={100} value={form.passingScore} onChange={(e) => setForm({ ...form, passingScore: parseInt(e.target.value) || 0 })} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-grenat-500 focus:border-grenat-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Durée (minutes)</label>
              <input type="number" required min={1} value={form.duration} onChange={(e) => setForm({ ...form, duration: parseInt(e.target.value) || 1 })} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-grenat-500 focus:border-grenat-500 outline-none" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Statut</label>
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-grenat-500 focus:border-grenat-500 outline-none">
              <option value="draft">Brouillon</option>
              <option value="active">Actif</option>
              <option value="archived">Archivé</option>
            </select>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-gray-600 border rounded-lg hover:bg-gray-50">Annuler</button>
            <button type="submit" disabled={saving} className="px-4 py-2 bg-grenat-700 text-white rounded-lg hover:bg-grenat-800 disabled:opacity-50">
              {saving ? "Enregistrement..." : editingQuiz ? "Modifier" : "Créer"}
            </button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={showDeleteModal} onClose={() => setShowDeleteModal(false)} title="Supprimer le quiz">
        <ConfirmDelete onConfirm={handleDelete} onCancel={() => setShowDeleteModal(false)} label={deletingQuiz?.title ?? ""} />
      </Modal>
    </div>
  );
}
