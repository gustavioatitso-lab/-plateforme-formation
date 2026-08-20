"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import MobileMenu from "./MobileMenu";

const links = [
  { href: "/admin", label: "Vue d'ensemble", icon: "📊" },
  { href: "/admin/users", label: "Utilisateurs", icon: "👥" },
  { href: "/admin/courses", label: "Formations", icon: "📚" },
  { href: "/admin/modules", label: "Modules", icon: "📁" },
  { href: "/admin/lessons", label: "Enseignements", icon: "🎬" },
  { href: "/admin/quizzes", label: "Quiz", icon: "❓" },
  { href: "/admin/questions", label: "Questions", icon: "📝" },
  { href: "/admin/attempts", label: "Tentatives", icon: "📋" },
  { href: "/admin/certificates", label: "Certificats", icon: "🎓" },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <>
      <MobileMenu links={links} theme="dark" />
      <aside className="hidden md:flex w-72 bg-grenat-950 text-white min-h-[calc(100vh-4rem)] flex-col">
        <div className="p-5 border-b border-grenat-800/50">
          <div className="flex items-center gap-3">
            <Image
              src="/logo_cdg.png"
              alt="Cité de Gloire"
              width={44}
              height={44}
              className="rounded-lg"
            />
            <div>
              <p className="font-semibold text-sm">Administration</p>
              <p className="text-xs text-grenat-300">Cité de Gloire</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {links.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${
                  isActive
                    ? "bg-grenat-700 text-white font-medium shadow-lg shadow-grenat-700/20"
                    : "text-grenat-200/60 hover:bg-grenat-900/50 hover:text-white"
                }`}
              >
                <span className="text-base">{link.icon}</span>
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-grenat-800/50">
          <Link href="/" className="text-xs text-grenat-300/50 hover:text-grenat-200 transition">
            ← Retour au site
          </Link>
        </div>
      </aside>
    </>
  );
}
