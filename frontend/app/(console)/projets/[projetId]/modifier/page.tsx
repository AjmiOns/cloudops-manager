import { notFound } from "next/navigation";
import ApiHorsService from "@/components/ApiHorsService";
import EnTetePage from "@/components/EnTetePage";
import FormulaireProjet from "@/components/FormulaireProjet";
import { ApiError, apiEquipes, apiProjets } from "@/lib/api";
import { requireRole } from "@/lib/auth";
export const metadata = { title: "Modifier un projet" };
export default async function ModifierProjet({ params }: any) {
    const session = await requireRole("admin");
    const { projetId } = await params;
    let projet, equipes;
    try {
        [projet, equipes] = await Promise.all([apiProjets.parId(projetId, session.apiToken), apiEquipes.toutes(session.apiToken)]);
    }
    catch (e) {
        if (e instanceof ApiError && e.status === 404)
            notFound();
        if (e instanceof ApiError)
            return <ApiHorsService message={e.message}/>;
        throw e;
    }
    return (<>
      <EnTetePage titre={`Modifier ${projet.name}`} description="Nom, description et équipe responsable."/>
      <FormulaireProjet equipes={equipes} projet={projet}/>
    </>);
}
