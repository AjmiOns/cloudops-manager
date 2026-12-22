import Link from "next/link";
import ApiHorsService from "@/components/ApiHorsService";
import BandeauErreur from "@/components/BandeauErreur";
import EnTetePage from "@/components/EnTetePage";
import { ApiError, apiProjets } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { dateCourte } from "@/lib/format";
import { peut } from "@/lib/roles";
import { ENVIRONNEMENTS, LIBELLES_ENV } from "@/lib/types";
export const metadata = { title: "Projets" };
export default async function Projets({ searchParams }: any) {
    const session = await requireUser();
    const { erreur, q, env } = await searchParams;
    let projets;
    try {
        projets = await apiProjets.tous(session.apiToken);
    }
    catch (e) {
        if (e instanceof ApiError)
            return <ApiHorsService message={e.message}/>;
        throw e;
    }
    return (<>
      <EnTetePage titre="Projets" description="Chaque projet a une équipe, des environnements et des serveurs." actions={peut(session.role, "projets:ecrire") && (<Link href="/projets/ajout" className="btn btn-primary">
              Nouveau projet
            </Link>)}/>
      <BandeauErreur message={erreur}/>
      <form className="card card-body mb-4">
        <div className="row g-2 align-items-end">
          <div className="col-md-5">
            <label className="form-label" htmlFor="q">Recherche (nom ou équipe)</label>
            <input className="form-control" id="q" name="q" defaultValue={q}/>
          </div>
          <div className="col-md-4">
            <label className="form-label" htmlFor="env">Environnement</label>
            <select className="form-select" id="env" name="env" defaultValue={env ?? ""}>
              <option value="">Tous</option>
              {ENVIRONNEMENTS.map((e) => (<option key={e} value={e}>{LIBELLES_ENV[e]}</option>))}
            </select>
          </div>
          <div className="col-md-3">
            <button className="btn btn-primary w-100">Appliquer</button>
          </div>
        </div>
      </form>

      {projets.length === 0 ? (<p className="text-secondary">Aucun projet pour l&apos;instant.</p>) : (<div className="row g-3">
          {projets.filter((p) => (!q || `${p.name} ${p.team?.name ?? ""}`.toLowerCase().includes(q.toLowerCase())) && (!env || p.environments.some((e) => e.type === env))).map((p) => (<div className="col-md-6 col-xl-4" key={p.id}>
              <article className="card h-100 carte-stat">
                <h2 className="h5 mb-1">
                  <Link href={`/projets/${p.id}`} className="text-decoration-none">
                    {p.name}
                  </Link>
                </h2>
                <p className="text-secondary small flex-grow-1">{p.description || "Aucune description."}</p>
                <div className="d-flex flex-wrap gap-1 mb-3">
                  {p.environments.length === 0 && <span className="text-secondary small">Aucun environnement</span>}
                  {p.environments.map((e) => (<span key={e.id} className="etiquette-env">
                      {e.name}
                    </span>))}
                </div>
                <div className="d-flex justify-content-between small text-secondary">
                  <span>{p.team ? p.team.name : "Sans équipe"}</span>
                  <span>
                    {p.serversCount} serveur{p.serversCount > 1 ? "s" : ""}, créé le {dateCourte(p.createdAt)}
                  </span>
                </div>
              </article>
            </div>))}
        </div>)}
    </>);
}
