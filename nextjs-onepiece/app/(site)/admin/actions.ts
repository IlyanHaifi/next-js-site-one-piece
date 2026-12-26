"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";

export async function supprimerTierListAdmin(id: string) {
  await requireAdmin();                               
  await prisma.tierList.deleteMany({ where: { id } }); 
  redirect("/admin");                                 
}