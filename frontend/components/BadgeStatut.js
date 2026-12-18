// Un seul endroit décide de la couleur de chaque statut ou gravité.
const TONS = {
    running: "ok",
    stopped: "neutre",
    maintenance: "warn",
    error: "crit",
    active: "crit",
    acknowledged: "warn",
    resolved: "ok",
    info: "neutre",
    warning: "warn",
    critical: "crit",
};
const LIBELLES = {
    running: "En marche",
    stopped: "Arrêté",
    maintenance: "Maintenance",
    error: "Erreur",
    active: "Active",
    acknowledged: "Acquittée",
    resolved: "Résolue",
    info: "Info",
    warning: "Avertissement",
    critical: "Critique",
};
export default function BadgeStatut({ statut }) {
    return <span className={`pastille pastille-${TONS[statut] ?? "neutre"}`}>{LIBELLES[statut] ?? statut}</span>;
}
