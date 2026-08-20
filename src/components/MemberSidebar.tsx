"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import MobileMenu from "./MobileMenu";

const links = [
  { href: "/member", label: "Mon tableau de bord", icon: "🏠" },
  { href: "/courses", label: "Toutes les formations", icon: "📚" },
  { href: "/member/courses", label: "Mes formations", icon: "📖" },
  { href: "/member/results", label: "Mes résultats", icon: "📝" },
  { href: "/member/certificates", label: "Mes certificats", icon: "🎓" },
];

export default function MemberSidebar() {
  const pathname = usePathname();

  return (
    <>
      <MobileMenu links={links} theme="light" />
      <aside className="hidden md:flex w-72 bg-white border-r min-h-[calc(100vh-4rem)] flex-col">
        <div className="p-5 border-b border-grenat-100">
          <div className="flex items-center gap-3">
            <Image
              src="/logo_cdg.png"
              alt="Cité de Gloire"
              width={44}
              height={44}
              className="rounded-lg"
            />
            <div>
              <p className="font-semibold text-sm">Mon espace</p>
              <p className="text-xs text-grenat-400">Cité de Gloire</p>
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
                    ? "bg-grenat-50 text-grenat-800 font-medium"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                }`}
              >
                <span className="text-base">{link.icon}</span>
                {link.label}
              </Link>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
