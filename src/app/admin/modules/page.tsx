"use client";

import { useEffect, useState } from "react";
import Modal, { ConfirmDelete } from "@/components/Modal";

interface CourseOption {
  id: string;
  title: string;
}

interface ModuleItem {
  id: string;
  title: string;
  description?: string;
  order: number;
  course?: CourseOption;
  courseId: string;
  createdAt: string;
}

const emptyForm = { title: "", description: "", courseId: "", order: 1 };

export default function AdminModulesPage() {
  const [modules, setModules] = useState<ModuleItem[]>([]);
  const [courses, setCourses] = useState<CourseOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingModule, setEditingModule] = useState<ModuleItem | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletingModule, setDeletingModule] = useState<ModuleItem | null>(null);

  const fetchData = async () => {
    try {
      const [modRes, courseRes] = await Promise.all([
        fetch("/api/admin/modules"),
        fetch("/api/admin/courses"),
      ]);
      if (!modRes.ok) throw new Error("Failed to fetch modules");
      if (!courseRes.ok) throw new Error("Failed to fetch courses");
      const [modData, courseData] = await Promise.all([modRes.json(), courseRes.json()]);
      setModules(modData);
      setCourses(courseData);
    } catch (error) {
      console.error("Failed to fetch data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const openCreate = () => {
    setEditingModule(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEdit = (mod: ModuleItem) => {
    setEditingModule(mod);
    setForm({ title: mod.title, description: mod.description || "", courseId: mod.courseId, order: mod.order });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingModule) {
        const res = await fetch("/api/admin/modules", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: editingModule.id, ...form }),
        });
        if (!res.ok) throw new Error("Failed to update module");
        const course = courses.find((c) => c.id === form.courseId);
        setModules((prev) => prev.map((m) => (m.id === editingModule.id ? { ...m, ...form, course } : m)));
      } else {
        const res = await fetch("/api/admin/modules", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        if (!res.ok) throw new Error("Failed to create module");
        const newModule = await res.json();
        setModules((prev) => [...prev, newModule]);
      }
      setShowModal(false);
    } catch (error) {
      console.error("Failed to save module:", error);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingModule) return;
    try {
      const res = await fetch(`/api/admin/modules/${deletingModule.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete module");
      setModules((prev) => prev.filter((m) => m.id !== deletingModule.id));
    } catch (error) {
      console.error("Failed to delete module:", error);
    } finally {
      setShowDeleteModal(false);
      setDeletingModule(null);
    }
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
          <h1 className="text-2xl font-bold text-gray-900">Gestion des modules</h1>
          <p className="text-sm text-gray-500 mt-1">Organisez le contenu des formations en modules.</p>
        </div>
        <button onClick={openCreate} className="px-4 py-2 bg-grenat-700 text-white text-sm font-medium rounded-lg hover:bg-grenat-800 transition-colors">
          + Ajouter
        </button>
      </div>

      {modules.length === 0 ? (
        <div className="bg-white rounded-lg border p-12 text-center">
          <p className="text-gray-500">Aucun module trouvé.</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg border overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b bg-gray-50">
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Titre</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Formation</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Ordre</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Date</th>
                <th className="text-right px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody>
              {modules.map((mod) => (
                <tr key={mod.id} className="border-b hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">{mod.title}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{mod.course?.title ?? "-"}</td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-gray-100 text-sm font-medium text-gray-700">{mod.order}</span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">{new Date(mod.createdAt).toLocaleDateString()}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => openEdit(mod)} className="px-3 py-1 text-xs font-medium text-grenat-700 hover:text-grenat-800 hover:bg-grenat-50 rounded transition-colors">Modifier</button>
                      <button onClick={() => { setDeletingModule(mod); setShowDeleteModal(true); }} className="px-3 py-1 text-xs font-medium text-red-600 hover:text-red-800 hover:bg-red-50 rounded transition-colors">Supprimer</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editingModule ? "Modifier le module" : "Ajouter un module"}>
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
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Ordre</label>
            <input type="number" required min={1} value={form.order} onChange={(e) => setForm({ ...form, order: parseInt(e.target.value) || 1 })} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-grenat-500 focus:border-grenat-500 outline-none" />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-gray-600 border rounded-lg hover:bg-gray-50">Annuler</button>
            <button type="submit" disabled={saving} className="px-4 py-2 bg-grenat-700 text-white rounded-lg hover:bg-grenat-800 disabled:opacity-50">
              {saving ? "Enregistrement..." : editingModule ? "Modifier" : "Créer"}
            </button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={showDeleteModal} onClose={() => setShowDeleteModal(false)} title="Supprimer le module">
        <ConfirmDelete onConfirm={handleDelete} onCancel={() => setShowDeleteModal(false)} label={deletingModule?.title ?? ""} />
      </Modal>
    </div>
  );
}
