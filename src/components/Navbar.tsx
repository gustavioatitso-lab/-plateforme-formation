"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useState } from "react";
import Image from "next/image";

export default function Navbar() {
  const { data: session, status } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);

  const userRole = (session?.user as any)?.role;

  return (
    <nav className="bg-white shadow-sm border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link href="/" className="flex items-center space-x-3">
              <Image
                src="/logo_cdg.png"
                alt="Cité de Gloire"
                width={48}
                height={48}
                className="rounded-lg"
                priority
              />
              <div className="flex flex-col leading-tight">
                <span className="font-bold text-lg text-grenat-800">Cité de Gloire</span>
                <span className="text-[10px] text-gray-400 -mt-1">Formation biblique</span>
              </div>
            </Link>
          </div>

          <div className="hidden md:flex items-center space-x-8">
            <Link href="/courses" className="text-gray-600 hover:text-grenat-700 transition">
              Formations
            </Link>

            {status === "loading" && (
              <div className="w-20 h-8 bg-gray-200 animate-pulse rounded" />
            )}

            {status === "unauthenticated" && (
              <>
                <Link href="/login" className="text-gray-600 hover:text-grenat-700 transition">
                  Connexion
                </Link>
                <Link
                  href="/register"
                  className="bg-grenat-700 text-white px-5 py-2 rounded-lg hover:bg-grenat-800 transition font-medium"
                >
                  S&apos;inscrire
                </Link>
              </>
            )}

            {status === "authenticated" && (
              <div className="flex items-center space-x-4">
                {userRole === "admin" && (
                  <Link href="/admin" className="text-gray-600 hover:text-grenat-700 transition">
                    Admin
                  </Link>
                )}
                <Link href="/member" className="text-gray-600 hover:text-grenat-700 transition">
                  Mon espace
                </Link>
                <span className="text-sm text-gray-500">{session?.user?.name}</span>
                <button
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="text-red-600 hover:text-red-700 text-sm"
                >
                  Déconnexion
                </button>
              </div>
            )}
          </div>

          <div className="md:hidden flex items-center">
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="text-gray-600 hover:text-gray-900"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {mobileOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t">
          <div className="px-4 py-3 space-y-3">
            <Link href="/courses" className="block text-gray-600" onClick={() => setMobileOpen(false)}>
              Formations
            </Link>
            {status === "authenticated" ? (
              <>
                {userRole === "admin" && (
                  <Link href="/admin" className="block text-gray-600" onClick={() => setMobileOpen(false)}>
                    Admin
                  </Link>
                )}
                <Link href="/member" className="block text-gray-600" onClick={() => setMobileOpen(false)}>
                  Mon espace
                </Link>
                <button
                  onClick={() => { signOut({ callbackUrl: "/" }); setMobileOpen(false); }}
                  className="block text-red-600"
                >
                  Déconnexion
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="block text-gray-600" onClick={() => setMobileOpen(false)}>
                  Connexion
                </Link>
                <Link href="/register" className="block text-grenat-700 font-medium" onClick={() => setMobileOpen(false)}>
                  S&apos;inscrire
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
