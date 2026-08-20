import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { NextResponse } from "next/server";

export async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session?.user || (session.user as any).role !== "admin") {
    return { error: NextResponse.json({ error: "Non autorisé" }, { status: 403 }), session: null };
  }
  return { error: null, session };
}
