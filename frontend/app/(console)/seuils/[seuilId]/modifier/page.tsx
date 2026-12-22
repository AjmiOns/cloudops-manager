import { notFound } from "next/navigation";
import ApiHorsService from "@/components/ApiHorsService";
import EnTetePage from "@/components/EnTetePage";
import FormulaireSeuil from "@/components/FormulaireSeuil";
import { ApiError, apiServeurs, apiSeuils } from "@/lib/api";
import { requireRole } from "@/lib/auth";
export const metadata = { title: "Modifier un seuil" };
export default async function ModifierSeuil({ params }: any) {
    const session = await requireRole("admin", "devops");
    const { seuilId } = await params;
    let seuil, serveurs;
    try {
        [seuil, serveurs] = await Promise.all([apiSeuils.parId(seuilId, session.apiToken), apiServeurs.tous(session.apiToken)]);
    }
    catch (e) {
        if (e instanceof ApiError && e.status === 404)
            notFound();
        if (e instanceof ApiError)
            return <ApiHorsService message={e.message}/>;
        throw e;
    }
    return (<>
      <EnTetePage titre="Modifier un seuil" description="Les alertes déjà créées ne changent pas : le nouveau seuil s'applique aux prochaines mesures."/>
      <FormulaireSeuil serveurs={serveurs} seuil={seuil}/>
    </>);
}
