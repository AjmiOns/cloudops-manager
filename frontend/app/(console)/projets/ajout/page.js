import ApiHorsService from "@/components/ApiHorsService";
import EnTetePage from "@/components/EnTetePage";
import FormulaireProjet from "@/components/FormulaireProjet";
import { ApiError, apiEquipes } from "@/lib/api";
import { requireRole } from "@/lib/auth";
export const metadata = { title: "Nouveau projet" };
export default async function AjoutProjet() {
    const session = await requireRole("admin");
    let equipes;
    try {
        equipes = await apiEquipes.toutes(session.apiToken);
    }
    catch (e) {
        if (e instanceof ApiError)
            return <ApiHorsService message={e.message}/>;
        throw e;
    }
    return (<>
      <EnTetePage titre="Nouveau projet" description="Créez le projet, puis ajoutez ses environnements depuis sa fiche."/>
      <FormulaireProjet equipes={equipes}/>
    </>);
}
