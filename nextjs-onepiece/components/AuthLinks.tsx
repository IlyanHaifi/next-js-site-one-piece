import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import { deconnecter } from "@/lib/actions/auth";

export async function AuthLinks() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <>
        <Link href="/inscription">Inscription</Link>
        <Link href="/connexion">Connexion</Link>
      </>
    );
  }

  return (
    <>
      <span className="font-medium">{user.displayUsername ?? user.name}</span>
      <form action={deconnecter}>
        <button type="submit" className="underline">
          Déconnexion
        </button>
      </form>
    </>
  );
}