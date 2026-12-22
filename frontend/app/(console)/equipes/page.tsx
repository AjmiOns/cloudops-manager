import { ajouterMembre, retirerMembre, supprimerEquipe, renommerEquipe } from "@/actions/equipes";
import ApiHorsService from "@/components/ApiHorsService";
import BandeauErreur from "@/components/BandeauErreur";
import BoutonConfirmer from "@/components/BoutonConfirmer";
import EnTetePage from "@/components/EnTetePage";
import FormulaireEquipe from "@/components/FormulaireEquipe";
import { ApiError, apiComptes, apiEquipes } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { LIBELLES_ROLES, peut } from "@/lib/roles";
export const metadata = { title: "Équipes" };
const libelleRole = (role) => LIBELLES_ROLES[role.toLowerCase()] ?? role;
export default async function Equipes({ searchParams }: any) {
    const session = await requireUser();
    const { erreur } = await searchParams;
    const admin = peut(session.role, "projets:ecrire");
    let equipes, comptes;
    try {
        // Seul l'admin peut lister les utilisateurs (pour ajouter des membres).
        [equipes, comptes] = await Promise.all([
            apiEquipes.toutes(session.apiToken),
            admin ? apiComptes.tous(session.apiToken) : Promise.resolve([]),
        ]);
    }
    catch (e) {
        if (e instanceof ApiError)
            return <ApiHorsService message={e.message}/>;
        throw e;
    }
    return (<>
      <EnTetePage titre="Équipes" description="Les équipes sont affectées aux projets et regroupent des utilisateurs."/>
      <BandeauErreur message={erreur}/>
      {admin && <FormulaireEquipe />}

      {equipes.length === 0 ? (<p className="text-secondary">Aucune équipe pour l&apos;instant.</p>) : (<div className="row g-3">
          {equipes.map((equipe) => {
                const idsMembres = new Set(equipe.members.map((m) => m.id));
                const candidats = comptes.filter((c) => !idsMembres.has(c.id));
                return (<div className="col-lg-6" key={equipe.id}>
                <div className="card h-100">
                  <div className="card-header d-flex justify-content-between align-items-center">
                    <span>
                      {equipe.name} <span className="text-secondary fw-normal small">({equipe.members.length})</span>
                    </span>
                    {admin && (<form action={supprimerEquipe}>
                        <input type="hidden" name="id" value={equipe.id}/>
                        <BoutonConfirmer libelle="Supprimer" message={`Supprimer l'équipe ${equipe.name} ?`}/>
                      </form>)}
                  </div>

                  {admin && (<form action={renommerEquipe} className="d-flex gap-2 px-4 py-2">
                      <input type="hidden" name="id" value={equipe.id}/>
                      <input className="form-control form-control-sm" name="name" defaultValue={equipe.name} aria-label={`Nom de l'équipe ${equipe.name}`}/>
                      <button className="btn btn-sm btn-light">Renommer</button>
                    </form>)}
                  {equipe.members.length === 0 ? (<div className="card-body text-secondary small">Aucun membre.</div>) : (<ul className="list-unstyled mb-0">
                      {equipe.members.map((m) => (<li key={m.id} className="d-flex justify-content-between align-items-center px-4 py-2" style={{ borderTop: "1px solid var(--line)" }}>
                          <div>
                            <div className="small fw-medium">{m.fullName}</div>
                            <div className="text-secondary" style={{ fontSize: "0.75rem" }}>
                              {m.email}, {libelleRole(m.role)}
                            </div>
                          </div>
                          {admin && (<form action={retirerMembre}>
                              <input type="hidden" name="id" value={equipe.id}/>
                              <input type="hidden" name="userId" value={m.id}/>
                              <button className="btn btn-sm btn-light">Retirer</button>
                            </form>)}
                        </li>))}
                    </ul>)}

                  {admin && candidats.length > 0 && (<form action={ajouterMembre} className="d-flex gap-2 px-4 py-3" style={{ borderTop: "1px solid var(--line)" }}>
                      <input type="hidden" name="id" value={equipe.id}/>
                      <select className="form-select form-select-sm" name="userId" defaultValue="" aria-label={`Ajouter un membre à ${equipe.name}`}>
                        <option value="">Ajouter un membre…</option>
                        {candidats.map((c) => (<option key={c.id} value={c.id}>
                            {c.fullName}
                          </option>))}
                      </select>
                      <button className="btn btn-sm btn-primary">Ajouter</button>
                    </form>)}
                </div>
              </div>);
            })}
        </div>)}
    </>);
}
