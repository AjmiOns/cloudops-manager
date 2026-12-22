import Link from "next/link";
import { acquitterAlerte, resoudreAlerte } from "@/actions/alertes";
import ApiHorsService from "@/components/ApiHorsService";
import BadgeStatut from "@/components/BadgeStatut";
import EnTetePage from "@/components/EnTetePage";
import { ApiError, apiAlertes } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { ilYa } from "@/lib/format";
import { peut } from "@/lib/roles";
import { GRAVITES, LIBELLES_ENV, STATUTS_ALERTE } from "@/lib/types";
export const metadata = { title: "Alertes" };
const LIBELLES_GRAVITE = { info: "Info", warning: "Avertissement", critical: "Critique" };
const LIBELLES_STATUT = { active: "Active", acknowledged: "Acquittée", resolved: "Résolue" };
export default async function Alertes({ searchParams }: any) {
    const session = await requireUser();
    const { gravite, statut } = await searchParams;
    let alertes;
    try {
        alertes = await apiAlertes.toutes(session.apiToken);
    }
    catch (e) {
        if (e instanceof ApiError)
            return <ApiHorsService message={e.message}/>;
        throw e;
    }
    let liste = alertes.toSorted((a, b) => b.createdAt.localeCompare(a.createdAt));
    if (gravite)
        liste = liste.filter((a) => a.severity === gravite);
    if (statut)
        liste = liste.filter((a) => a.status === statut);
    const peutTraiter = peut(session.role, "alertes:traiter");
    return (<>
      <EnTetePage titre="Alertes" description="Historique des incidents. Acquittez une alerte pour dire que vous la traitez, résolvez-la quand c'est fini."/>

      <div className="card card-body mb-4">
        <form className="row g-2 align-items-end">
        <div className="col-6 col-md-3">
          <label className="form-label" htmlFor="gravite">
            Gravité
          </label>
          <select className="form-select" id="gravite" name="gravite" defaultValue={gravite ?? ""}>
            <option value="">Toutes</option>
            {GRAVITES.map((g) => (<option key={g} value={g}>
                {LIBELLES_GRAVITE[g]}
              </option>))}
          </select>
        </div>
        <div className="col-6 col-md-3">
          <label className="form-label" htmlFor="statut">
            Statut
          </label>
          <select className="form-select" id="statut" name="statut" defaultValue={statut ?? ""}>
            <option value="">Tous</option>
            {STATUTS_ALERTE.map((s) => (<option key={s} value={s}>
                {LIBELLES_STATUT[s]}
              </option>))}
          </select>
        </div>
        <div className="col-12 col-md-2">
          <button className="btn btn-primary w-100">Appliquer</button>
        </div>
      </form>
      </div>

      {liste.length === 0 ? (<p className="text-secondary">Aucune alerte ne correspond à ces filtres.</p>) : (<div className="card">
          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead>
                <tr>
                  <th>Gravité</th>
                  <th>Alerte</th>
                  <th>Serveur</th>
                  <th>Déclenchée</th>
                  <th>Statut</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {liste.map((a) => (<tr key={a.id}>
                    <td>
                      <BadgeStatut statut={a.severity}/>
                    </td>
                    <td className="fw-medium">{a.message}</td>
                    <td>
                      {a.server ? (<>
                          <Link href={`/serveurs/${a.server.id}`} className="font-monospace small text-decoration-none">
                            {a.server.name}
                          </Link>
                          <div className="text-secondary small">{LIBELLES_ENV[a.server.environment]}</div>
                        </>) : ("—")}
                    </td>
                    <td className="text-secondary small text-nowrap">{ilYa(a.createdAt)}</td>
                    <td>
                      <BadgeStatut statut={a.status}/>
                    </td>
                    <td className="text-end">
                      {peutTraiter && a.status !== "resolved" && (<div className="d-inline-flex gap-2">
                          {a.status === "active" && (<form action={acquitterAlerte}>
                              <input type="hidden" name="id" value={a.id}/>
                              <button className="btn btn-sm btn-outline-secondary">Acquitter</button>
                            </form>)}
                          <form action={resoudreAlerte}>
                            <input type="hidden" name="id" value={a.id}/>
                            <button className="btn btn-sm btn-outline-success">Résoudre</button>
                          </form>
                        </div>)}
                    </td>
                  </tr>))}
              </tbody>
            </table>
          </div>
        </div>)}
    </>);
}
