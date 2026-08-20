"use client";

import { useEffect, useState } from "react";
import Modal, { ConfirmDelete } from "@/components/Modal";

interface Certificate {
  id: string;
  number: string;
  status: string;
  createdAt: string;
  user?: { name: string };
  course?: { title: string };
}

export default function AdminCertificatesPage() {
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletingCert, setDeletingCert] = useState<Certificate | null>(null);

  const fetchCertificates = async () => {
    try {
      const res = await fetch("/api/admin/certificates");
      if (!res.ok) throw new Error("Failed to fetch certificates");
      const data = await res.json();
      setCertificates(data);
    } catch (error) {
      console.error("Failed to fetch certificates:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCertificates(); }, []);

  const handleRevoke = async (cert: Certificate) => {
    try {
      const res = await fetch(`/api/admin/certificates/${cert.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "revoked" }),
      });
      if (!res.ok) throw new Error("Failed to revoke certificate");
      setCertificates((prev) => prev.map((c) => (c.id === cert.id ? { ...c, status: "revoked" } : c)));
    } catch (error) {
      console.error("Failed to revoke certificate:", error);
    }
  };

  const handleDelete = async () => {
    if (!deletingCert) return;
    try {
      const res = await fetch(`/api/admin/certificates/${deletingCert.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete certificate");
      setCertificates((prev) => prev.filter((c) => c.id !== deletingCert.id));
    } catch (error) {
      console.error("Failed to delete certificate:", error);
    } finally {
      setShowDeleteModal(false);
      setDeletingCert(null);
    }
  };

  const statusBadge = (status: string) => {
    const styles: Record<string, string> = {
      issued: "bg-green-100 text-green-700",
      revoked: "bg-red-100 text-red-700",
    };
    return styles[status] || "bg-gray-100 text-gray-700";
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
        <h1 className="text-2xl font-bold text-gray-900">Gestion des certificats</h1>
        <p className="text-sm text-gray-500 mt-1">Consultez et gérez les certificats émis.</p>
      </div>

      {certificates.length === 0 ? (
        <div className="bg-white rounded-lg border p-12 text-center">
          <p className="text-gray-500">Aucun certificat trouvé.</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg border overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b bg-gray-50">
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Numéro</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Utilisateur</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Formation</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Statut</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Date</th>
                <th className="text-right px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody>
              {certificates.map((cert) => (
                <tr key={cert.id} className="border-b hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 text-sm text-gray-500 font-mono">{cert.number}</td>
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">{cert.user?.name ?? "-"}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{cert.course?.title ?? "-"}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${statusBadge(cert.status)}`}>{cert.status}</span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">{new Date(cert.createdAt).toLocaleDateString()}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {cert.status !== "revoked" && (
                        <button onClick={() => handleRevoke(cert)} className="px-3 py-1 text-xs font-medium text-orange-600 hover:text-orange-800 hover:bg-orange-50 rounded transition-colors">
                          Révoquer
                        </button>
                      )}
                      <button onClick={() => { setDeletingCert(cert); setShowDeleteModal(true); }} className="px-3 py-1 text-xs font-medium text-red-600 hover:text-red-800 hover:bg-red-50 rounded transition-colors">
                        Supprimer
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal isOpen={showDeleteModal} onClose={() => setShowDeleteModal(false)} title="Supprimer le certificat">
        <ConfirmDelete onConfirm={handleDelete} onCancel={() => setShowDeleteModal(false)} label={`certificat ${deletingCert?.number ?? ""}`} />
      </Modal>
    </div>
  );
}
