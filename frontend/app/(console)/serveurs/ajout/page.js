import ApiHorsService from "@/components/ApiHorsService";
import EnTetePage from "@/components/EnTetePage";
import FormulaireServeur from "@/components/FormulaireServeur";
import { ApiError, apiProjets } from "@/lib/api";
import { requireRole } from "@/lib/auth";
export const metadata = { title: "Ajouter un serveur" };
export default async function AjoutServeur() {
    const session = await requireRole("admin", "devops");
    let projets;
    try {
        projets = await apiProjets.tous(session.apiToken);
    }
    catch (e) {
        if (e instanceof ApiError)
            return <ApiHorsService message={e.message}/>;
        throw e;
    }
    return (<>
      <EnTetePage titre="Ajouter un serveur" description="Une fiche de serveur : aucun vrai serveur n'est créé, seule la base est renseignée."/>
      <FormulaireServeur projets={projets}/>
    </>);
}
