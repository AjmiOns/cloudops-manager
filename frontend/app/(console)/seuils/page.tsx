import Link from "next/link";
import { supprimerSeuil } from "@/actions/seuils";
import ApiHorsService from "@/components/ApiHorsService";
import BadgeStatut from "@/components/BadgeStatut";
import BandeauErreur from "@/components/BandeauErreur";
import BoutonConfirmer from "@/components/BoutonConfirmer";
import EnTetePage from "@/components/EnTetePage";
import { ApiError, apiSeuils } from "@/lib/api";
import { requireRole } from "@/lib/auth";
import { LIBELLES_METRIQUES } from "@/lib/types";
export const metadata = { title: "Seuils d'alerte" };
export default async function Seuils({ searchParams }: any) {
    const session = await requireRole("admin", "devops");
    const { erreur } = await searchParams;
    let seuils;
    try {
        seuils = await apiSeuils.tous(session.apiToken);
    }
    catch (e) {
        if (e instanceof ApiError)
            return <ApiHorsService message={e.message}/>;
        throw e;
    }
    return (<>
      <EnTetePage titre="Seuils d'alerte" description="Quand une mesure dépasse un seuil, une alerte est créée avec la gravité choisie." actions={<Link href="/seuils/ajout" className="btn btn-primary">
            Ajouter un seuil
          </Link>}/>

      <BandeauErreur message={erreur}/>

      {seuils.length === 0 ? (<p className="text-secondary">Aucun seuil configuré : aucune alerte ne sera créée.</p>) : (<div className="card">
          <div className="table-responsive">
            <table className="table align-middle">
              <thead>
                <tr>
                  <th>Règle</th>
                  <th>Gravité</th>
                  <th>Serveur concerné</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {seuils.map((s) => (<tr key={s.id}>
                    <td className="fw-medium">
                      {LIBELLES_METRIQUES[s.metricType]} <span className="text-secondary fw-normal">au-dessus de</span>{" "}
                      <span className="tabulaire">{s.threshold} %</span>
                    </td>
                    <td>
                      <BadgeStatut statut={s.severity}/>
                    </td>
                    <td>
                      {s.server ? (<Link href={`/serveurs/${s.server.id}`} className="font-monospace small text-decoration-none">
                          {s.server.name}
                        </Link>) : (<span className="text-secondary">Tous les serveurs</span>)}
                    </td>
                    <td className="text-end">
                      <div className="d-inline-flex gap-2">
                        <Link href={`/seuils/${s.id}/modifier`} className="btn btn-sm btn-light">
                          Modifier
                        </Link>
                        <form action={supprimerSeuil}>
                          <input type="hidden" name="id" value={s.id}/>
                          <BoutonConfirmer libelle="Supprimer" message="Supprimer ce seuil et l'historique de ses alertes ?"/>
                        </form>
                      </div>
                    </td>
                  </tr>))}
              </tbody>
            </table>
          </div>
        </div>)}
    </>);
}
