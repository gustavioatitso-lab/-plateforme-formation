"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";

type SidebarLink = {
  href: string;
  label: string;
  icon?: string;
  danger?: boolean;
};

export default function MobileMenu({ links, theme }: { links: SidebarLink[]; theme?: "dark" | "light" }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const isDark = theme === "dark";

  return (
    <>
      {/* Hamburger button - visible only on small screens */}
      <button
        onClick={() => setOpen(!open)}
        className="md:hidden fixed top-3 left-3 z-50 bg-white shadow-lg rounded-lg p-2 border"
        aria-label="Menu"
      >
        <div className="w-5 h-0.5 bg-gray-700 mb-1 rounded" />
        <div className="w-5 h-0.5 bg-gray-700 mb-1 rounded" />
        <div className="w-5 h-0.5 bg-gray-700 rounded" />
      </button>

      {/* Overlay */}
      {open && (
        <div
          className="md:hidden fixed inset-0 bg-black/40 z-40"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Sidebar drawer */}
      <div
        className={`md:hidden fixed top-0 left-0 z-40 h-full w-64 transform transition-transform duration-200 ${
          isDark ? "bg-gray-950" : "bg-white"
        } shadow-xl ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="p-5 space-y-1">
          {links.map((link) => {
            const isActive = pathname === link.href;
            return (
              <a
                key={link.href}
                href={link.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${
                  link.danger
                    ? "text-red-400 hover:bg-red-950/30"
                    : isActive
                      ? isDark
                        ? "bg-white/10 text-white font-medium"
                        : "bg-grenat-50 text-grenat-800 font-medium"
                      : isDark
                        ? "text-gray-400 hover:bg-white/5 hover:text-white"
                        : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                }`}
              >
                {link.icon && <span className="text-base">{link.icon}</span>}
                {link.label}
              </a>
            );
          })}
        </div>
      </div>
    </>
  );
}
