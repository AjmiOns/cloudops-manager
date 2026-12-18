import Link from "next/link";
import { inscription } from "@/actions/auth";
import FormulaireAuth from "@/components/FormulaireAuth";
export const metadata = { title: "Inscription" };
export default function Inscription() {
    return (<div>
      <h1 className="h3 fw-semibold mb-1">Créer votre compte</h1>
      <p className="text-secondary small mb-4">Un nouveau compte démarre avec le rôle Lecteur. Un administrateur peut le modifier.</p>
      <FormulaireAuth action={inscription} libelle="Créer le compte" inscription/>
      <p className="text-secondary small mt-4 mb-0">
        Déjà un compte ? <Link href="/login">Se connecter</Link>
      </p>
    </div>);
}
