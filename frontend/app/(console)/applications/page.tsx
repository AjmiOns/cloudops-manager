import Link from "next/link";
import { supprimerApplication } from "@/actions/applications";
import ApiHorsService from "@/components/ApiHorsService";
import BadgeStatut from "@/components/BadgeStatut";
import BandeauErreur from "@/components/BandeauErreur";
import BoutonConfirmer from "@/components/BoutonConfirmer";
import EnTetePage from "@/components/EnTetePage";
import { ApiError, apiApplications } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { peut } from "@/lib/roles";
import { ENVIRONNEMENTS, LIBELLES_ENV, STATUTS_APPLICATION } from "@/lib/types";
export const metadata = { title: "Applications" };
const LIBELLES_STATUT: any = { running: "En marche", stopped: "Arrêté", deploying: "Déploiement", failed: "Échec" };
export default async function Applications({ searchParams }: any) {
    const session = await requireUser();
    const { erreur, q, serveur, env, statut } = await searchParams;
    let applications;
    try {
        applications = await apiApplications.toutes(session.apiToken);
    }
    catch (e) {
        if (e instanceof ApiError)
            return <ApiHorsService message={e.message}/>;
        throw e;
    }
    const serveurs = [...new Set<any>(applications.map((a) => a.server?.name).filter((nom) => Boolean(nom)))].sort();
    let liste = applications;
    if (q)
        liste = liste.filter((a) => a.name.toLowerCase().includes(q.toLowerCase()));
    if (serveur)
        liste = liste.filter((a) => a.server?.name === serveur);
    if (env)
        liste = liste.filter((a) => a.environment?.type === env);
    if (statut)
        liste = liste.filter((a) => a.status === statut);
    liste = liste.toSorted((a, b) => a.name.localeCompare(b.name));
    const peutEcrire = peut(session.role, "applications:ecrire");
    return (<>
      <EnTetePage titre="Applications" description="Les applications installées sur vos serveurs : version, environnement et statut." actions={peutEcrire && (<Link href="/applications/ajout" className="btn btn-primary">
              Ajouter une application
            </Link>)}/>

      <BandeauErreur message={erreur}/>

      <div className="card card-body mb-4">
        <form className="row g-2 align-items-end">
          <div className="col-12 col-md-3">
            <label className="form-label" htmlFor="q">
              Recherche (nom)
            </label>
            <input className="form-control" id="q" name="q" defaultValue={q}/>
          </div>
          <div className="col-6 col-md-3">
            <label className="form-label" htmlFor="serveur">
              Serveur
            </label>
            <select className="form-select" id="serveur" name="serveur" defaultValue={serveur ?? ""}>
              <option value="">Tous</option>
              {serveurs.map((nom) => (<option key={nom} value={nom}>
                  {nom}
                </option>))}
            </select>
          </div>
          <div className="col-6 col-md-2">
            <label className="form-label" htmlFor="env">
              Environnement
            </label>
            <select className="form-select" id="env" name="env" defaultValue={env ?? ""}>
              <option value="">Tous</option>
              {ENVIRONNEMENTS.map((e) => (<option key={e} value={e}>
                  {LIBELLES_ENV[e]}
                </option>))}
            </select>
          </div>
          <div className="col-6 col-md-2">
            <label className="form-label" htmlFor="statut">
              Statut
            </label>
            <select className="form-select" id="statut" name="statut" defaultValue={statut ?? ""}>
              <option value="">Tous</option>
              {STATUTS_APPLICATION.map((s) => (<option key={s} value={s}>
                  {LIBELLES_STATUT[s]}
                </option>))}
            </select>
          </div>
          <div className="col-6 col-md-2">
            <button className="btn btn-primary w-100">Appliquer</button>
          </div>
        </form>
      </div>

      {liste.length === 0 ? (<p className="text-secondary">Aucune application ne correspond à ces filtres.</p>) : (<div className="card">
          <div className="table-responsive">
            <table className="table align-middle">
              <thead>
                <tr>
                  <th>Application</th>
                  <th>Serveur</th>
                  <th>Environnement</th>
                  <th>Statut</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {liste.map((a) => (<tr key={a.id}>
                    <td>
                      <span className="fw-medium">{a.name}</span>
                      <div className="font-monospace text-secondary small">v{a.version}</div>
                    </td>
                    <td>
                      {a.server ? (<Link href={`/serveurs/${a.server.id}`} className="font-monospace small text-decoration-none">
                          {a.server.name}
                        </Link>) : ("—")}
                    </td>
                    <td>
                      <span className="etiquette-env">{a.environment?.name ?? "—"}</span>
                    </td>
                    <td>
                      <BadgeStatut statut={a.status}/>
                    </td>
                    <td className="text-end">
                      {peutEcrire && (<div className="d-inline-flex gap-2">
                          <Link href={`/applications/${a.id}/modifier`} className="btn btn-sm btn-light">
                            Modifier
                          </Link>
                          <form action={supprimerApplication}>
                            <input type="hidden" name="id" value={a.id}/>
                            <BoutonConfirmer libelle="Supprimer" message={`Supprimer l'application ${a.name} ? Cette action est définitive.`}/>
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
