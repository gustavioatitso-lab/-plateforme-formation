"use client";

import { useEffect, useState } from "react";
import Modal, { ConfirmDelete } from "@/components/Modal";

interface QuizOption {
  id: string;
  title: string;
}

interface Answer {
  text: string;
  isCorrect: boolean;
}

interface Question {
  id: string;
  question: string;
  type: string;
  points: number;
  order: number;
  quiz?: QuizOption;
  quizId: string;
  answers?: Answer[];
}

const emptyForm = {
  question: "",
  quizId: "",
  type: "qcm",
  points: 1,
  order: 1,
  answers: [
    { text: "", isCorrect: true },
    { text: "", isCorrect: false },
    { text: "", isCorrect: false },
    { text: "", isCorrect: false },
  ] as Answer[],
};

export default function AdminQuestionsPage() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [quizzes, setQuizzes] = useState<QuizOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletingQuestion, setDeletingQuestion] = useState<Question | null>(null);

  const fetchData = async () => {
    try {
      const [questionRes, quizRes] = await Promise.all([
        fetch("/api/admin/questions"),
        fetch("/api/admin/quizzes"),
      ]);
      if (!questionRes.ok) throw new Error("Failed to fetch questions");
      if (!quizRes.ok) throw new Error("Failed to fetch quizzes");
      const [questionData, quizData] = await Promise.all([questionRes.json(), quizRes.json()]);
      setQuestions(questionData);
      setQuizzes(quizData);
    } catch (error) {
      console.error("Failed to fetch data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const openCreate = () => {
    setEditingQuestion(null);
    setForm({ ...emptyForm, answers: emptyForm.answers.map((a) => ({ ...a })) });
    setShowModal(true);
  };

  const openEdit = (q: Question) => {
    setEditingQuestion(q);
    const answers = q.answers && q.answers.length >= 4
      ? q.answers.map((a) => ({ ...a }))
      : emptyForm.answers.map((a) => ({ ...a }));
    setForm({
      question: q.question,
      quizId: q.quizId,
      type: q.type,
      points: q.points,
      order: q.order,
      answers,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form };
      if (form.type === "text") delete (payload as Record<string, unknown>).answers;
      if (editingQuestion) {
        const res = await fetch("/api/admin/questions", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: editingQuestion.id, ...payload }),
        });
        if (!res.ok) throw new Error("Failed to update question");
        const quiz = quizzes.find((q) => q.id === form.quizId);
        setQuestions((prev) => prev.map((q) => (q.id === editingQuestion.id ? { ...q, ...payload, quiz } : q)));
      } else {
        const res = await fetch("/api/admin/questions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error("Failed to create question");
        const newQuestion = await res.json();
        setQuestions((prev) => [...prev, newQuestion]);
      }
      setShowModal(false);
    } catch (error) {
      console.error("Failed to save question:", error);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingQuestion) return;
    try {
      const res = await fetch(`/api/admin/questions/${deletingQuestion.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete question");
      setQuestions((prev) => prev.filter((q) => q.id !== deletingQuestion.id));
    } catch (error) {
      console.error("Failed to delete question:", error);
    } finally {
      setShowDeleteModal(false);
      setDeletingQuestion(null);
    }
  };

  const setCorrectAnswer = (index: number) => {
    setForm({
      ...form,
      answers: form.answers.map((a, i) => ({ ...a, isCorrect: i === index })),
    });
  };

  const updateAnswerText = (index: number, text: string) => {
    setForm({
      ...form,
      answers: form.answers.map((a, i) => (i === index ? { ...a, text } : a)),
    });
  };

  const typeBadge = (type: string) => {
    const styles: Record<string, string> = {
      qcm: "bg-blue-100 text-blue-700",
      text: "bg-gray-100 text-gray-700",
    };
    return styles[type] || "bg-gray-100 text-gray-700";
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
          <h1 className="text-2xl font-bold text-gray-900">Gestion des questions</h1>
          <p className="text-sm text-gray-500 mt-1">Gérez les questions et leurs configurations.</p>
        </div>
        <button onClick={openCreate} className="px-4 py-2 bg-grenat-700 text-white text-sm font-medium rounded-lg hover:bg-grenat-800 transition-colors">
          + Ajouter
        </button>
      </div>

      {questions.length === 0 ? (
        <div className="bg-white rounded-lg border p-12 text-center">
          <p className="text-gray-500">Aucune question trouvée.</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg border overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b bg-gray-50">
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Question</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Quiz</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Type</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Points</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Ordre</th>
                <th className="text-right px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody>
              {questions.map((q) => (
                <tr key={q.id} className="border-b hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 text-sm font-medium text-gray-900 max-w-md truncate">{q.question}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{q.quiz?.title ?? "-"}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${typeBadge(q.type)}`}>{q.type}</span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-700 font-medium">{q.points}</td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-gray-100 text-sm font-medium text-gray-700">{q.order}</span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => openEdit(q)} className="px-3 py-1 text-xs font-medium text-grenat-700 hover:text-grenat-800 hover:bg-grenat-50 rounded transition-colors">Modifier</button>
                      <button onClick={() => { setDeletingQuestion(q); setShowDeleteModal(true); }} className="px-3 py-1 text-xs font-medium text-red-600 hover:text-red-800 hover:bg-red-50 rounded transition-colors">Supprimer</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editingQuestion ? "Modifier la question" : "Ajouter une question"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Question</label>
            <textarea rows={3} required value={form.question} onChange={(e) => setForm({ ...form, question: e.target.value })} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-grenat-500 focus:border-grenat-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Quiz</label>
            <select required value={form.quizId} onChange={(e) => setForm({ ...form, quizId: e.target.value })} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-grenat-500 focus:border-grenat-500 outline-none">
              <option value="">Sélectionner un quiz</option>
              {quizzes.map((q) => (
                <option key={q.id} value={q.id}>{q.title}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-grenat-500 focus:border-grenat-500 outline-none">
                <option value="qcm">QCM</option>
                <option value="text">Texte</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Points</label>
              <input type="number" required min={1} value={form.points} onChange={(e) => setForm({ ...form, points: parseInt(e.target.value) || 1 })} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-grenat-500 focus:border-grenat-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Ordre</label>
              <input type="number" required min={1} value={form.order} onChange={(e) => setForm({ ...form, order: parseInt(e.target.value) || 1 })} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-grenat-500 focus:border-grenat-500 outline-none" />
            </div>
          </div>

          {form.type === "qcm" && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Réponses (cochez la bonne)</label>
              <div className="space-y-2">
                {form.answers.map((answer, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="correctAnswer"
                      checked={answer.isCorrect}
                      onChange={() => setCorrectAnswer(idx)}
                      className="h-4 w-4 text-grenat-700 focus:ring-grenat-500"
                    />
                    <input
                      type="text"
                      placeholder={`Réponse ${idx + 1}`}
                      value={answer.text}
                      onChange={(e) => updateAnswerText(idx, e.target.value)}
                      className="flex-1 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-grenat-500 focus:border-grenat-500 outline-none text-sm"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-gray-600 border rounded-lg hover:bg-gray-50">Annuler</button>
            <button type="submit" disabled={saving} className="px-4 py-2 bg-grenat-700 text-white rounded-lg hover:bg-grenat-800 disabled:opacity-50">
              {saving ? "Enregistrement..." : editingQuestion ? "Modifier" : "Créer"}
            </button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={showDeleteModal} onClose={() => setShowDeleteModal(false)} title="Supprimer la question">
        <ConfirmDelete onConfirm={handleDelete} onCancel={() => setShowDeleteModal(false)} label={deletingQuestion?.question?.substring(0, 50) ?? ""} />
      </Modal>
    </div>
  );
}
