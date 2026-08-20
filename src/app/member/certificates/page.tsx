"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Certificate = {
  id: string;
  certificateNumber: string;
  issuedAt: string;
  status: string;
  course: { title: string };
};

export default function MemberCertificatesPage() {
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/certificates")
      .then((res) => res.json())
      .then((data) => setCertificates(data.certificates || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Mes certificats</h1>

      {loading ? (
        <div className="bg-white rounded-xl border p-6 animate-pulse">
          <div className="h-5 bg-gray-200 rounded w-1/3" />
        </div>
      ) : certificates.length === 0 ? (
        <div className="bg-white rounded-xl border p-16 text-center text-gray-500">
          <p className="text-5xl mb-4">🎓</p>
          <p className="text-lg mb-2">Aucun certificat pour le moment</p>
          <p className="text-sm mb-4">
            Réussissez les quiz de vos formations pour obtenir un certificat.
          </p>
          <Link
            href="/courses"
            className="inline-block bg-grenat-700 text-white px-6 py-2 rounded-lg hover:bg-grenat-800 text-sm"
          >
            Explorer les formations
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {certificates.map((cert) => (
            <div
              key={cert.id}
              className="bg-white rounded-xl border p-6 flex items-center justify-between"
            >
              <div>
                <h2 className="font-semibold">{cert.course.title}</h2>
                <p className="text-xs text-gray-500 mt-1">
                  N° {cert.certificateNumber}
                </p>
                <p className="text-xs text-gray-500">
                  Délivré le {new Date(cert.issuedAt).toLocaleDateString("fr-FR", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </p>
              </div>
              <div className="flex gap-2">
                <a
                  href={`/api/certificates/${cert.id}/download`}
                  className="bg-emerald-500 text-white px-4 py-2 rounded-lg hover:bg-emerald-600 text-sm"
                >
                  📥 PDF
                </a>
                <Link
                  href={`/verify/${cert.certificateNumber}`}
                  className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 text-sm"
                >
                  Vérifier
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
