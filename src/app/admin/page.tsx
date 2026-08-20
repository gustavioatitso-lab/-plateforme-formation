"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";

type Stats = {
  users: number;
  courses: number;
  quizzes: number;
  certificates: number;
  attempts: number;
  activeUsers: number;
  publishedCourses: number;
};

export default function AdminDashboard() {
  const { data: session } = useSession();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/stats")
      .then((res) => res.json())
      .then(setStats)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Tableau de bord</h1>
        <p className="text-gray-500 text-sm mt-1">
          Bonjour {session?.user?.name} — voici l&apos;état de la plateforme.
        </p>
      </div>

      {/* Stats principales */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
        <StatCard
          icon="👥"
          label="Utilisateurs"
          value={loading ? "—" : stats?.users ?? 0}
          color="bg-blue-500"
          sub={stats?.activeUsers ? `${stats.activeUsers} actifs` : undefined}
        />
        <StatCard
          icon="📚"
          label="Formations"
          value={loading ? "—" : stats?.courses ?? 0}
          color="bg-green-500"
          sub={stats?.publishedCourses ? `${stats.publishedCourses} publiées` : undefined}
        />
        <StatCard
          icon="❓"
          label="Quiz"
          value={loading ? "—" : stats?.quizzes ?? 0}
          color="bg-amber-500"
        />
        <StatCard
          icon="📋"
          label="Tentatives"
          value={loading ? "—" : stats?.attempts ?? 0}
          color="bg-purple-500"
        />
        <StatCard
          icon="🎓"
          label="Certificats"
          value={loading ? "—" : stats?.certificates ?? 0}
          color="bg-emerald-500"
        />
      </div>

      {/* Info */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border p-6">
          <h2 className="font-semibold mb-3">⚡ Accès rapides</h2>
          <div className="space-y-2 text-sm">
            <a href="/admin/courses" className="block text-grenat-700 hover:underline">→ Créer une formation</a>
            <a href="/admin/users" className="block text-grenat-700 hover:underline">→ Gérer les utilisateurs</a>
            <a href="/admin/quizzes" className="block text-grenat-700 hover:underline">→ Créer un quiz</a>
            <a href="/admin/questions" className="block text-grenat-700 hover:underline">→ Ajouter des questions</a>
          </div>
        </div>
        <div className="bg-white rounded-xl border p-6">
          <h2 className="font-semibold mb-3">📈 Activité</h2>
          <p className="text-sm text-gray-500">
            {stats?.attempts ? `${stats.attempts} tentatives de quiz au total` : "Aucune tentative pour le moment"}
          </p>
          <p className="text-sm text-gray-500 mt-1">
            {stats?.certificates ? `${stats.certificates} certificats délivrés` : "Aucun certificat délivré"}
          </p>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  color,
  sub,
}: {
  icon: string;
  label: string;
  value: string | number;
  color: string;
  sub?: string;
}) {
  return (
    <div className="bg-white rounded-xl border p-5">
      <div className="flex items-center gap-3 mb-3">
        <div className={`w-10 h-10 ${color} rounded-lg flex items-center justify-center text-xl`}>
          {icon}
        </div>
        <p className="text-sm text-gray-500">{label}</p>
      </div>
      <p className="text-3xl font-bold">{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
    </div>
  );
}
