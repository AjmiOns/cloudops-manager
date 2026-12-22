import ApiHorsService from "@/components/ApiHorsService";
import EnTetePage from "@/components/EnTetePage";
import FormulaireApplication from "@/components/FormulaireApplication";
import { ApiError, apiProjets, apiServeurs } from "@/lib/api";
import { requireRole } from "@/lib/auth";
import { optionsEnvironnements } from "@/lib/options";
export const metadata = { title: "Ajouter une application" };
export default async function AjoutApplication() {
    const session = await requireRole("admin", "devops");
    let serveurs, projets;
    try {
        [serveurs, projets] = await Promise.all([apiServeurs.tous(session.apiToken), apiProjets.tous(session.apiToken)]);
    }
    catch (e) {
        if (e instanceof ApiError)
            return <ApiHorsService message={e.message}/>;
        throw e;
    }
    return (<>
      <EnTetePage titre="Ajouter une application" description="Déclarez une application installée sur l'un de vos serveurs."/>
      <FormulaireApplication serveurs={serveurs} environnements={optionsEnvironnements(projets)}/>
    </>);
}
