// Indicateurs du tableau de bord : capacité totale et anneaux de répartition (SVG, sans dépendance).
function Anneau({ titre, parts }: any) {
  const total = parts.reduce((t, p) => t + p.valeur, 0);
  let debut = 0;
  return (
    <div className="col-lg-4">
      <div className="card h-100 carte-anneau">
        <div className="card-header">{titre}</div>
        <div className="card-body d-flex align-items-center gap-4 flex-wrap">
          <svg viewBox="0 0 42 42" width="140" height="140" role="img" aria-label={`${titre} : ${total}`}>
            <circle cx="21" cy="21" r="15.9155" fill="none" stroke="#e8edf0" strokeWidth="5" />
            {total > 0 && parts.map((p) => {
              const part = (p.valeur / total) * 100;
              const arc = (<circle key={p.libelle} cx="21" cy="21" r="15.9155" fill="none" stroke={p.couleur} strokeWidth="5"
                strokeDasharray={`${part} ${100 - part}`} strokeDashoffset={25 - debut} />);
              debut += part;
              return arc;
            })}
            <text x="21" y="22" textAnchor="middle" fontSize="9" fontWeight="700" fill="#12232d">{total}</text>
            <text x="21" y="27.5" textAnchor="middle" fontSize="3.2" fill="#576c78">au total</text>
          </svg>
          <ul className="list-unstyled small mb-0 flex-grow-1">
            {parts.map((p) => (
              <li key={p.libelle} className="d-flex align-items-center gap-2 py-1">
                <span className="rounded-circle" style={{ width: 10, height: 10, background: p.couleur }} />
                <span className="flex-grow-1">{p.libelle}</span>
                <strong className="tabulaire">{p.valeur}</strong>
                <span className="text-secondary tabulaire">{total ? Math.round((p.valeur / total) * 100) : 0} %</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export default function StatsAvancees({ serveurs, alertes }: any) {
  const somme = (f) => serveurs.reduce((t, s) => t + f(s), 0);
  const moyenne = (cle) => {
    const actifs = serveurs.filter((s) => s.lastMetric?.isUp);
    return actifs.length ? Math.round(actifs.reduce((t, s) => t + s.lastMetric[cle], 0) / actifs.length) : 0;
  };
  const chiffres = [
    ["vCPU", somme((s) => s.cpu)],
    ["Mémoire", `${somme((s) => s.ram)} Go`],
    ["Stockage", `${somme((s) => s.storage)} Go`],
    ["CPU moyen", `${moyenne("cpuUsage")} %`],
    ["RAM moyenne", `${moyenne("ramUsage")} %`],
  ];
  const compte = (liste, cle, valeur) => liste.filter((x) => x[cle] === valeur).length;
  const couleurs = ["#0b7a75", "#4a5fc1", "#c98a0b", "#b53636", "#7b4fa3", "#9aa7af"];
  const fournisseurs = [...new Set<any>(serveurs.map((s) => s.provider))];
  const ouvertes = alertes.filter((a) => a.status !== "resolved");

  return (
    <>
      <section aria-label="Capacité de la flotte" className="bandeau-capacite mb-4">
        {chiffres.map(([libelle, valeur]) => (
          <div key={libelle}>
            <span>{libelle}</span>
            <strong className="tabulaire">{valeur}</strong>
          </div>
        ))}
      </section>
      <div className="row g-4 mb-4">
        <Anneau titre="État des serveurs" parts={[["running", "En marche", "#2e8b5c"], ["maintenance", "Maintenance", "#c98a0b"], ["stopped", "Arrêtés", "#9aa7af"], ["error", "En erreur", "#b53636"]]
          .map(([cle, libelle, couleur]) => ({ libelle, couleur, valeur: compte(serveurs, "status", cle) }))} />
        <Anneau titre="Alertes ouvertes par gravité" parts={[["critical", "Critiques", "#b53636"], ["warning", "Avertissements", "#c98a0b"], ["info", "Infos", "#4a5fc1"]]
          .map(([cle, libelle, couleur]) => ({ libelle, couleur, valeur: compte(ouvertes, "severity", cle) }))} />
        <Anneau titre="Serveurs par fournisseur" parts={fournisseurs.map((f, i) => ({ libelle: f, couleur: couleurs[i % couleurs.length], valeur: compte(serveurs, "provider", f) }))} />
      </div>
    </>
  );
}
