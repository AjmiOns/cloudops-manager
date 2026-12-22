import { changerRole, supprimerUtilisateur } from "@/actions/utilisateurs";
import ApiHorsService from "@/components/ApiHorsService";
import BandeauErreur from "@/components/BandeauErreur";
import BoutonConfirmer from "@/components/BoutonConfirmer";
import EnTetePage from "@/components/EnTetePage";
import { ApiError, apiComptes } from "@/lib/api";
import { requireRole } from "@/lib/auth";
import { dateCourte } from "@/lib/format";
import { LIBELLES_ROLES } from "@/lib/roles";
export const metadata = { title: "Utilisateurs" };
const ROLES_API = ["ADMIN", "DEVOPS", "VIEWER"];
export default async function Utilisateurs({ searchParams }: any) {
    const session = await requireRole("admin");
    const { erreur } = await searchParams;
    let comptes;
    try {
        comptes = await apiComptes.tous(session.apiToken);
    }
    catch (e) {
        if (e instanceof ApiError)
            return <ApiHorsService message={e.message}/>;
        throw e;
    }
    return (<>
      <EnTetePage titre="Utilisateurs" description="Comptes et rôles. Un nouveau compte démarre toujours en Lecteur."/>
      <BandeauErreur message={erreur}/>

      <div className="card">
        <div className="table-responsive">
          <table className="table align-middle">
            <thead>
              <tr>
                <th>Utilisateur</th>
                <th>Rôle</th>
                <th>Créé le</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {comptes.map((c) => {
            const moi = c.id === session.id;
            return (<tr key={c.id}>
                    <td>
                      <span className="fw-medium">{c.fullName}</span>
                      {moi && <span className="pastille pastille-neutre ms-2">Vous</span>}
                      <div className="text-secondary small">{c.email}</div>
                    </td>
                    <td>
                      {moi ? (<span className="small">{LIBELLES_ROLES[c.role.toLowerCase()] ?? c.role}</span>) : (<form action={changerRole} className="d-flex gap-2">
                          <input type="hidden" name="id" value={c.id}/>
                          <select className="form-select form-select-sm" name="role" defaultValue={c.role} aria-label={`Rôle de ${c.fullName}`} style={{ width: "10rem" }}>
                            {ROLES_API.map((r) => (<option key={r} value={r}>
                                {LIBELLES_ROLES[r.toLowerCase()]}
                              </option>))}
                          </select>
                          <button className="btn btn-sm btn-light">Enregistrer</button>
                        </form>)}
                    </td>
                    <td className="text-secondary small text-nowrap">{dateCourte(c.createdAt)}</td>
                    <td className="text-end">
                      {!moi && (<form action={supprimerUtilisateur}>
                          <input type="hidden" name="id" value={c.id}/>
                          <BoutonConfirmer libelle="Supprimer" message={`Supprimer le compte de ${c.fullName} ?`}/>
                        </form>)}
                    </td>
                  </tr>);
        })}
            </tbody>
          </table>
        </div>
      </div>
    </>);
}
