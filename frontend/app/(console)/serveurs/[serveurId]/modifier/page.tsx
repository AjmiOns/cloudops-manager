import { notFound } from "next/navigation";
import ApiHorsService from "@/components/ApiHorsService";
import EnTetePage from "@/components/EnTetePage";
import FormulaireServeur from "@/components/FormulaireServeur";
import { ApiError, apiProjets, apiServeurs } from "@/lib/api";
import { requireRole } from "@/lib/auth";
export const metadata = { title: "Modifier un serveur" };
export default async function ModifierServeur({ params }: any) {
    const session = await requireRole("admin", "devops");
    const { serveurId } = await params;
    let serveur, projets;
    try {
        [serveur, projets] = await Promise.all([apiServeurs.parId(serveurId, session.apiToken), apiProjets.tous(session.apiToken)]);
    }
    catch (e) {
        if (e instanceof ApiError && e.status === 404)
            notFound();
        if (e instanceof ApiError)
            return <ApiHorsService message={e.message}/>;
        throw e;
    }
    return (<>
      <EnTetePage titre={`Modifier ${serveur.name}`} description="Les changements sont visibles tout de suite dans le catalogue et le tableau de bord."/>
      <FormulaireServeur projets={projets} serveur={serveur}/>
    </>);
}
