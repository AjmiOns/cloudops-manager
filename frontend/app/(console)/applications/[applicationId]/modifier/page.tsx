import { notFound } from "next/navigation";
import ApiHorsService from "@/components/ApiHorsService";
import EnTetePage from "@/components/EnTetePage";
import FormulaireApplication from "@/components/FormulaireApplication";
import { ApiError, apiApplications, apiProjets, apiServeurs } from "@/lib/api";
import { requireRole } from "@/lib/auth";
import { optionsEnvironnements } from "@/lib/options";
export const metadata = { title: "Modifier une application" };
export default async function ModifierApplication({ params }: any) {
    const session = await requireRole("admin", "devops");
    const { applicationId } = await params;
    let application, serveurs, projets;
    try {
        [application, serveurs, projets] = await Promise.all([
            apiApplications.parId(applicationId, session.apiToken),
            apiServeurs.tous(session.apiToken),
            apiProjets.tous(session.apiToken),
        ]);
    }
    catch (e) {
        if (e instanceof ApiError && e.status === 404)
            notFound();
        if (e instanceof ApiError)
            return <ApiHorsService message={e.message}/>;
        throw e;
    }
    return (<>
      <EnTetePage titre={`Modifier ${application.name}`} description="Changez la version, le statut ou l'emplacement de l'application."/>
      <FormulaireApplication serveurs={serveurs} environnements={optionsEnvironnements(projets)} application={application}/>
    </>);
}
