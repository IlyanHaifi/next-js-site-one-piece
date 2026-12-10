import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";


export const getSession = cache(async () => {
  return auth.api.getSession({ headers: await headers() });
});


export async function getCurrentUser() {
  const session = await getSession();
  return session?.user ?? null;
}


export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/connexion");
  }
  return user;
}

export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "ADMIN") {
    redirect("/");
  }
  return user;
}