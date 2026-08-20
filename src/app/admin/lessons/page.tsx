"use client";

import { useEffect, useState } from "react";
import Modal, { ConfirmDelete } from "@/components/Modal";

interface ModuleOption {
  id: string;
  title: string;
}

interface Lesson {
  id: string;
  title: string;
  description?: string;
  videoUrl?: string;
  duration: number;
  order: number;
  status: string;
  module?: ModuleOption;
  moduleId: string;
  createdAt: string;
}

const emptyForm = { title: "", description: "", moduleId: "", videoUrl: "", duration: 0, status: "draft", order: 1 };

export default function AdminLessonsPage() {
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [modules, setModules] = useState<ModuleOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingLesson, setEditingLesson] = useState<Lesson | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletingLesson, setDeletingLesson] = useState<Lesson | null>(null);

  const fetchData = async () => {
    try {
      const [lessonRes, moduleRes] = await Promise.all([
        fetch("/api/admin/lessons"),
        fetch("/api/admin/modules"),
      ]);
      if (!lessonRes.ok) throw new Error("Failed to fetch lessons");
      if (!moduleRes.ok) throw new Error("Failed to fetch modules");
      const [lessonData, moduleData] = await Promise.all([lessonRes.json(), moduleRes.json()]);
      setLessons(lessonData);
      setModules(moduleData);
    } catch (error) {
      console.error("Failed to fetch data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const openCreate = () => {
    setEditingLesson(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEdit = (lesson: Lesson) => {
    setEditingLesson(lesson);
    setForm({
      title: lesson.title,
      description: lesson.description || "",
      moduleId: lesson.moduleId,
      videoUrl: lesson.videoUrl || "",
      duration: lesson.duration,
      status: lesson.status,
      order: lesson.order,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingLesson) {
        const res = await fetch("/api/admin/lessons", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: editingLesson.id, ...form }),
        });
        if (!res.ok) throw new Error("Failed to update lesson");
        const mod = modules.find((m) => m.id === form.moduleId);
        setLessons((prev) => prev.map((l) => (l.id === editingLesson.id ? { ...l, ...form, module: mod } : l)));
      } else {
        const res = await fetch("/api/admin/lessons", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        if (!res.ok) throw new Error("Failed to create lesson");
        const newLesson = await res.json();
        setLessons((prev) => [...prev, newLesson]);
      }
      setShowModal(false);
    } catch (error) {
      console.error("Failed to save lesson:", error);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingLesson) return;
    try {
      const res = await fetch(`/api/admin/lessons/${deletingLesson.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete lesson");
      setLessons((prev) => prev.filter((l) => l.id !== deletingLesson.id));
    } catch (error) {
      console.error("Failed to delete lesson:", error);
    } finally {
      setShowDeleteModal(false);
      setDeletingLesson(null);
    }
  };

  const statusBadge = (status: string) => {
    const styles: Record<string, string> = {
      published: "bg-green-100 text-green-700",
      draft: "bg-yellow-100 text-yellow-700",
    };
    return styles[status] || "bg-gray-100 text-gray-700";
  };

  const formatDuration = (seconds: number) => {
    if (seconds < 60) return `${seconds}s`;
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return s > 0 ? `${m}min ${s}s` : `${m}min`;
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
          <h1 className="text-2xl font-bold text-gray-900">Gestion des enseignements</h1>
          <p className="text-sm text-gray-500 mt-1">Gérez les enseignements au sein des modules.</p>
        </div>
        <button onClick={openCreate} className="px-4 py-2 bg-grenat-700 text-white text-sm font-medium rounded-lg hover:bg-grenat-800 transition-colors">
          + Ajouter
        </button>
      </div>

      {lessons.length === 0 ? (
        <div className="bg-white rounded-lg border p-12 text-center">
          <p className="text-gray-500">Aucun enseignement trouvé.</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg border overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b bg-gray-50">
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Titre</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Module</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Durée</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Statut</th>
                <th className="text-right px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody>
              {lessons.map((lesson) => (
                <tr key={lesson.id} className="border-b hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">{lesson.title}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{lesson.module?.title ?? "-"}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{formatDuration(lesson.duration)}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${statusBadge(lesson.status)}`}>{lesson.status}</span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => openEdit(lesson)} className="px-3 py-1 text-xs font-medium text-grenat-700 hover:text-grenat-800 hover:bg-grenat-50 rounded transition-colors">Modifier</button>
                      <button onClick={() => { setDeletingLesson(lesson); setShowDeleteModal(true); }} className="px-3 py-1 text-xs font-medium text-red-600 hover:text-red-800 hover:bg-red-50 rounded transition-colors">Supprimer</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editingLesson ? "Modifier l'enseignement" : "Ajouter un enseignement"}>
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
            <label className="block text-sm font-medium text-gray-700 mb-1">Module</label>
            <select required value={form.moduleId} onChange={(e) => setForm({ ...form, moduleId: e.target.value })} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-grenat-500 focus:border-grenat-500 outline-none">
              <option value="">Sélectionner un module</option>
              {modules.map((m) => (
                <option key={m.id} value={m.id}>{m.title}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">URL de la vidéo</label>
            <input type="text" value={form.videoUrl} onChange={(e) => setForm({ ...form, videoUrl: e.target.value })} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-grenat-500 focus:border-grenat-500 outline-none" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Durée (secondes)</label>
              <input type="number" required min={0} value={form.duration} onChange={(e) => setForm({ ...form, duration: parseInt(e.target.value) || 0 })} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-grenat-500 focus:border-grenat-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Ordre</label>
              <input type="number" required min={1} value={form.order} onChange={(e) => setForm({ ...form, order: parseInt(e.target.value) || 1 })} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-grenat-500 focus:border-grenat-500 outline-none" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Statut</label>
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-grenat-500 focus:border-grenat-500 outline-none">
              <option value="draft">Brouillon</option>
              <option value="published">Publié</option>
            </select>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-gray-600 border rounded-lg hover:bg-gray-50">Annuler</button>
            <button type="submit" disabled={saving} className="px-4 py-2 bg-grenat-700 text-white rounded-lg hover:bg-grenat-800 disabled:opacity-50">
              {saving ? "Enregistrement..." : editingLesson ? "Modifier" : "Créer"}
            </button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={showDeleteModal} onClose={() => setShowDeleteModal(false)} title="Supprimer l'enseignement">
        <ConfirmDelete onConfirm={handleDelete} onCancel={() => setShowDeleteModal(false)} label={deletingLesson?.title ?? ""} />
      </Modal>
    </div>
  );
}
