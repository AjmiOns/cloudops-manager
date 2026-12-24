import Link from "next/link";
import { redirect } from "next/navigation";
import { connexion } from "@/actions/auth";
import FormulaireAuth from "@/components/FormulaireAuth";
import { getSession } from "@/lib/auth";
export const metadata = { title: "Connexion" };
export default async function Login({ searchParams }: any) {
    if (await getSession())
        redirect("/");
    const { suite, expiree } = await searchParams;
    return (<div>
      <h1 className="h3 fw-semibold mb-1">Connexion à CloudOps</h1>
      <p className="text-secondary small mb-4">Utilisez le compte créé par votre administrateur.</p>
      {expiree && (<p className="alerte-erreur" role="alert">
          Votre session a expiré. Reconnectez-vous.
        </p>)}
      <FormulaireAuth action={connexion} libelle="Se connecter" suite={suite ?? ""}/>
      <p className="text-secondary small mt-4 mb-0">
        Nouveau ici ? <Link href="/inscription">Créer un compte</Link>
      </p>
    </div>);
}
