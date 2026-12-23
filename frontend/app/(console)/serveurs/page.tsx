import Link from "next/link";
import { supprimerServeur } from "@/actions/serveurs";
import ApiHorsService from "@/components/ApiHorsService";
import BandeauErreur from "@/components/BandeauErreur";
import BadgeStatut from "@/components/BadgeStatut";
import BarreUsage from "@/components/BarreUsage";
import BoutonConfirmer from "@/components/BoutonConfirmer";
import EnTetePage from "@/components/EnTetePage";
import { ApiError, apiServeurs } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { pourcent } from "@/lib/format";
import { peut } from "@/lib/roles";
import { ENVIRONNEMENTS, LIBELLES_ENV, STATUTS_SERVEUR } from "@/lib/types";
export const metadata = { title: "Serveurs" };
const LIBELLES_STATUT: any = { running: "En marche", stopped: "Arrêté", maintenance: "Maintenance", error: "Erreur" };
const TRIS = {
    nom: (a, b) => a.name.localeCompare(b.name),
    cpu: (a, b) => (b.lastMetric?.cpuUsage ?? 0) - (a.lastMetric?.cpuUsage ?? 0),
    ram: (a, b) => (b.lastMetric?.ramUsage ?? 0) - (a.lastMetric?.ramUsage ?? 0),
};
export default async function Serveurs({ searchParams }: any) {
    const session = await requireUser();
    const { erreur, q, fournisseur, statut, env, tri } = await searchParams;
    let serveurs;
    try {
        serveurs = await apiServeurs.tous(session.apiToken);
    }
    catch (e) {
        if (e instanceof ApiError)
            return <ApiHorsService message={e.message}/>;
        throw e;
    }
    const fournisseurs = [...new Set<any>(serveurs.map((s) => s.provider))].sort();
    let liste = serveurs;
    if (q)
        liste = liste.filter((s) => s.name.toLowerCase().includes(q.toLowerCase()) || s.ip.includes(q));
    if (fournisseur)
        liste = liste.filter((s) => s.provider === fournisseur);
    if (statut)
        liste = liste.filter((s) => s.status === statut);
    if (env)
        liste = liste.filter((s) => s.environments.includes(env));
    if (tri && TRIS[tri])
        liste = liste.toSorted(TRIS[tri]);
    const peutEcrire = peut(session.role, "serveurs:ecrire");
    return (<>
      <EnTetePage titre="Serveurs" description="Vos VPS et VM : fournisseur, ressources, adresse IP et état." actions={peutEcrire && (<Link href="/serveurs/ajout" className="btn btn-primary">
              Ajouter un serveur
            </Link>)}/>

      <BandeauErreur message={erreur}/>
      {/* Formulaire GET : les filtres deviennent ?q=…&statut=… dans l'URL */}
      <div className="card card-body mb-4">
        <form className="row g-2 align-items-end">
        <div className="col-12 col-md-3">
          <label className="form-label" htmlFor="q">
            Recherche (nom ou IP)
          </label>
          <input className="form-control" id="q" name="q" defaultValue={q}/>
        </div>
        <div className="col-6 col-md-2">
          <label className="form-label" htmlFor="fournisseur">
            Fournisseur
          </label>
          <select className="form-select" id="fournisseur" name="fournisseur" defaultValue={fournisseur ?? ""}>
            <option value="">Tous</option>
            {fournisseurs.map((f) => (<option key={f} value={f}>
                {f}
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
            {STATUTS_SERVEUR.map((s) => (<option key={s} value={s}>
                {LIBELLES_STATUT[s]}
              </option>))}
          </select>
        </div>
        <div className="col-6 col-md-2">
          <label className="form-label" htmlFor="tri">
            Trier par
          </label>
          <select className="form-select" id="tri" name="tri" defaultValue={tri ?? ""}>
            <option value="">—</option>
            <option value="nom">Nom</option>
            <option value="cpu">CPU utilisé</option>
            <option value="ram">RAM utilisée</option>
          </select>
        </div>
        <div className="col-12 col-md-1">
          <button className="btn btn-primary w-100">OK</button>
        </div>
      </form>
      </div>

      {liste.length === 0 ? (<p className="text-secondary">Aucun serveur ne correspond à ces filtres.</p>) : (<div className="card">
          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead>
                <tr>
                  <th>Nom</th>
                  <th>Fournisseur</th>
                  <th>Ressources</th>
                  <th>Adresse IP</th>
                  <th>Environnement</th>
                  <th>Statut</th>
                  <th style={{ width: 130 }}>CPU</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {liste.map((s) => (<tr key={s.id}>
                    <td>
                      <Link href={`/serveurs/${s.id}`} className="font-monospace small fw-medium text-decoration-none">
                        {s.name}
                      </Link>
                    </td>
                    <td>
                      {s.provider}
                      <div className="text-secondary small">{s.region}</div>
                    </td>
                    <td className="small tabulaire">
                      {s.cpu} vCPU, {s.ram} Go, {s.storage} Go
                    </td>
                    <td className="font-monospace small">{s.ip}</td>
                    <td>
                      {[...new Set<string>(s.environments.filter(Boolean))].map((e) => (<span key={e} className="etiquette-env me-1">{LIBELLES_ENV[e]}</span>))}
                    </td>
                    <td>
                      <BadgeStatut statut={s.status}/>
                    </td>
                    <td>
                      <div className="small tabulaire mb-1">{pourcent(s.lastMetric?.cpuUsage ?? 0)}</div>
                      <BarreUsage valeur={s.lastMetric?.cpuUsage ?? 0} etiquette={`CPU de ${s.name}`}/>
                    </td>
                    <td className="text-end">
                      {peutEcrire && (<div className="d-inline-flex gap-2">
                          <Link href={`/serveurs/${s.id}/modifier`} className="btn btn-sm btn-light">
                            Modifier
                          </Link>
                          <form action={supprimerServeur}>
                            <input type="hidden" name="id" value={s.id}/>
                            <BoutonConfirmer libelle="Supprimer" message={`Supprimer le serveur ${s.name} ? Ses applications, mesures, seuils et alertes seront aussi supprimés.`}/>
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
