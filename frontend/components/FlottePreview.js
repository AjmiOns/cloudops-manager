const FLOTTE = [
    { nom: "web-prod-01", region: "eu-west", cpu: 42, etat: "ok" },
    { nom: "api-prod-01", region: "eu-west", cpu: 71, etat: "ok" },
    { nom: "db-prod-01", region: "eu-central", cpu: 93, etat: "critique" },
    { nom: "web-staging-01", region: "eu-west", cpu: 18, etat: "ok" },
    { nom: "worker-dev-02", region: "us-east", cpu: 0, etat: "arret" },
];
const COULEURS = { ok: "#34d399", critique: "#f87171", arret: "#64748b" };
// Aperçu décoratif, statique : aucune donnée réelle.
export default function FlottePreview() {
    return (<div className="apercu-flotte rounded-4" aria-hidden="true">
      <div className="d-flex justify-content-between align-items-center px-3 py-3">
        <span className="fw-semibold text-white">Flotte</span>
        <span className="small">5 serveurs, 1 à surveiller</span>
      </div>

      {FLOTTE.map((serveur, index) => (<div key={serveur.nom} className="ligne d-flex align-items-center gap-3 px-3 py-2">
          <span className="rounded-circle d-inline-block" style={{ width: 8, height: 8, background: COULEURS[serveur.etat] }}/>
          <div className="flex-grow-1">
            <div className="font-monospace small text-white">{serveur.nom}</div>
            <div className="small" style={{ opacity: 0.7 }}>
              {serveur.region}
            </div>
          </div>
          <div className="piste" style={{ width: 96 }}>
            <div className="remplissage" style={{ width: `${serveur.cpu}%`, background: COULEURS[serveur.etat], animationDelay: `${300 + index * 90}ms` }}/>
          </div>
          <span className="small tabulaire text-end" style={{ width: 40 }}>
            {serveur.cpu} %
          </span>
        </div>))}

      <div className="m-2 rounded-3 d-flex gap-3 px-3 py-2" style={{ background: "rgba(248,113,113,0.12)" }}>
        <span className="rounded-circle d-inline-block mt-2 flex-shrink-0" style={{ width: 8, height: 8, background: "#f87171" }}/>
        <div>
          <div className="small text-white">db-prod-01 : CPU au-dessus de 90 %</div>
          <div className="small" style={{ opacity: 0.7 }}>
            Alerte critique, il y a 2 min
          </div>
        </div>
      </div>
    </div>);
}
