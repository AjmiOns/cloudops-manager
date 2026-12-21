import ApiHorsService from "@/components/ApiHorsService";
import EnTetePage from "@/components/EnTetePage";
import FormulaireSeuil from "@/components/FormulaireSeuil";
import { ApiError, apiServeurs } from "@/lib/api";
import { requireRole } from "@/lib/auth";
export const metadata = { title: "Ajouter un seuil" };
export default async function AjoutSeuil() {
    const session = await requireRole("admin", "devops");
    let serveurs;
    try {
        serveurs = await apiServeurs.tous(session.apiToken);
    }
    catch (e) {
        if (e instanceof ApiError)
            return <ApiHorsService message={e.message}/>;
        throw e;
    }
    return (<>
      <EnTetePage titre="Ajouter un seuil" description="Exemple : CPU au-dessus de 90 % sur tous les serveurs, gravité critique."/>
      <FormulaireSeuil serveurs={serveurs}/>
    </>);
}
