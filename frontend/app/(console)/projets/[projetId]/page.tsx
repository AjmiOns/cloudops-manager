import Link from "next/link";
import { notFound } from "next/navigation";
import { supprimerEnvironnement, supprimerProjet, modifierEnvironnement } from "@/actions/projets";
import ApiHorsService from "@/components/ApiHorsService";
import BadgeStatut from "@/components/BadgeStatut";
import BandeauErreur from "@/components/BandeauErreur";
import BoutonConfirmer from "@/components/BoutonConfirmer";
import EnTetePage from "@/components/EnTetePage";
import FormulaireEnvironnement from "@/components/FormulaireEnvironnement";
import { ApiError, apiProjets, apiServeurs } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { dateCourte } from "@/lib/format";
import { peut } from "@/lib/roles";
import { ENVIRONNEMENTS, LIBELLES_ENV } from "@/lib/types";
export const metadata = { title: "Projet" };
export default async function DetailProjet({ params, searchParams, }: any) {
    const session = await requireUser();
    const { projetId } = await params;
    const { erreur } = await searchParams;
    let projet, serveurs;
    try {
        [projet, serveurs] = await Promise.all([apiProjets.parId(projetId, session.apiToken), apiServeurs.tous(session.apiToken)]);
    }
    catch (e) {
        if (e instanceof ApiError && e.status === 404)
            notFound();
        if (e instanceof ApiError)
            return <ApiHorsService message={e.message}/>;
        throw e;
    }
    const admin = peut(session.role, "projets:ecrire");
    const serveursProjet = serveurs.filter((s) => s.project?.id === projet.id);
    return (<>
      <EnTetePage titre={projet.name} description={projet.description || undefined} actions={admin && (<>
              <Link href={`/projets/${projet.id}/modifier`} className="btn btn-light btn-sm">
                Modifier
              </Link>
              <form action={supprimerProjet}>
                <input type="hidden" name="id" value={projet.id}/>
                <BoutonConfirmer libelle="Supprimer" message={`Supprimer le projet ${projet.name} avec ses environnements et leurs applications ?`}/>
              </form>
            </>)}/>
      <BandeauErreur message={erreur}/>

      <div className="row g-4 mb-4">
        <div className="col-lg-7">
          <div className="card h-100">
            <div className="card-header">Environnements</div>
            {projet.environments.length === 0 ? (<div className="card-body text-secondary small">Aucun environnement. Ajoutez-en un ci-dessous.</div>) : (<div className="table-responsive">
                <table className="table align-middle">
                  <thead>
                    <tr>
                      <th>Nom</th>
                      <th>Type</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {projet.environments.map((e) => (<tr key={e.id}>
                        <td className="fw-medium">{admin ? (<form action={modifierEnvironnement} className="d-flex gap-2">
                            <input type="hidden" name="id" value={e.id}/>
                            <input type="hidden" name="projetId" value={projet.id}/>
                            <input className="form-control form-control-sm" name="name" defaultValue={e.name} aria-label="Nom"/>
                            <select className="form-select form-select-sm" name="type" defaultValue={e.type} aria-label="Type">
                              {ENVIRONNEMENTS.map((t) => (<option key={t} value={t}>{LIBELLES_ENV[t]}</option>))}
                            </select>
                            <button className="btn btn-sm btn-light">Enregistrer</button>
                          </form>) : e.name}</td>
                        <td>
                          <span className="etiquette-env">{LIBELLES_ENV[e.type]}</span>
                        </td>
                        <td className="text-end">
                          {admin && (<form action={supprimerEnvironnement}>
                              <input type="hidden" name="id" value={e.id}/>
                              <input type="hidden" name="projetId" value={projet.id}/>
                              <BoutonConfirmer libelle="Supprimer" message={`Supprimer l'environnement ${e.name} et ses applications ?`}/>
                            </form>)}
                        </td>
                      </tr>))}
                  </tbody>
                </table>
              </div>)}
            {admin && <FormulaireEnvironnement projetId={projet.id}/>}
          </div>
        </div>

        <div className="col-lg-5">
          <div className="card h-100">
            <div className="card-header">Informations</div>
            <dl className="row mb-0 p-4 small">
              <dt className="col-5 text-secondary fw-normal">Équipe</dt>
              <dd className="col-7">{projet.team ? projet.team.name : "Aucune équipe"}</dd>
              <dt className="col-5 text-secondary fw-normal">Créé le</dt>
              <dd className="col-7">{dateCourte(projet.createdAt)}</dd>
              <dt className="col-5 text-secondary fw-normal">Serveurs</dt>
              <dd className="col-7 mb-0 tabulaire">{projet.serversCount}</dd>
            </dl>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">Serveurs du projet</div>
        {serveursProjet.length === 0 ? (<div className="card-body text-secondary small">Aucun serveur n&apos;est rattaché à ce projet.</div>) : (<div className="table-responsive">
            <table className="table align-middle">
              <thead>
                <tr>
                  <th>Serveur</th>
                  <th>Environnement</th>
                  <th>Statut</th>
                </tr>
              </thead>
              <tbody>
                {serveursProjet.map((s) => (<tr key={s.id}>
                    <td>
                      <Link href={`/serveurs/${s.id}`} className="font-monospace small fw-medium text-decoration-none">
                        {s.name}
                      </Link>
                    </td>
                    <td>
                      <span className="etiquette-env">{LIBELLES_ENV[s.environment]}</span>
                    </td>
                    <td>
                      <BadgeStatut statut={s.status}/>
                    </td>
                  </tr>))}
              </tbody>
            </table>
          </div>)}
      </div>
    </>);
}
