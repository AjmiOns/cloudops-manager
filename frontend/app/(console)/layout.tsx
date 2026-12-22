import Coque from "@/components/Coque";
import { ApiError, apiAlertes } from "@/lib/api";
import { requireUser } from "@/lib/auth";
// Enveloppe de toutes les pages connectées : barre latérale + barre du haut.
export default async function ConsoleLayout({ children }: any) {
    const session = await requireUser();
    // Le layout est sur toutes les pages : si l'API tombe, il doit rester affichable.
    let nbAlertes = 0;
    try {
        nbAlertes = (await apiAlertes.toutes(session.apiToken)).filter((a) => a.status === "active").length;
    }
    catch (e) {
        if (!(e instanceof ApiError))
            throw e;
    }
    return (<Coque utilisateur={{ fullName: session.fullName, email: session.email, role: session.role }} nbAlertes={nbAlertes}>
      {children}
    </Coque>);
}
