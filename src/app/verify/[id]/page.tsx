"use client";

import { useState } from "react";

export default function VerifyCertificatePage() {
  const [number, setNumber] = useState("");
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setResult(null);
    setLoading(true);

    try {
      const res = await fetch(`/api/certificates/${number}/verify`);
      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Certificat non trouvé");
      } else {
        setResult(data);
      }
    } catch {
      setError("Erreur lors de la vérification");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Vérifier un certificat</h1>
          <p className="text-gray-600">
            Entrez le numéro du certificat pour vérifier son authenticité.
          </p>
        </div>

        <div className="bg-white p-8 rounded-xl shadow-sm border">
          <form onSubmit={handleVerify} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Numéro du certificat
              </label>
              <input
                type="text"
                value={number}
                onChange={(e) => setNumber(e.target.value)}
                required
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-grenat-500 focus:outline-none"
                placeholder="CERT-202608-XXXXXXXX"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-grenat-700 text-white py-2 rounded-lg hover:bg-grenat-800 disabled:opacity-50"
            >
              {loading ? "Vérification..." : "Vérifier"}
            </button>
          </form>

          {error && (
            <div className="mt-4 bg-red-50 text-red-600 p-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          {result && (
            <div className="mt-4 bg-green-50 p-4 rounded-lg">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-green-600 text-xl">
                  {result.valid ? "✅" : "❌"}
                </span>
                <span className="font-medium text-green-800">
                  {result.valid ? "Certificat authentique" : "Certificat invalide"}
                </span>
              </div>
              <div className="text-sm text-gray-700 space-y-1">
                <p><strong>N° :</strong> {result.certificate.number}</p>
                <p><strong>Étudiant :</strong> {result.certificate.studentName}</p>
                <p><strong>Formation :</strong> {result.certificate.courseName}</p>
                <p><strong>Date :</strong> {new Date(result.certificate.issuedAt).toLocaleDateString("fr-FR")}</p>
                <p><strong>Statut :</strong> {result.certificate.status}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
