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
    deploying: "warn",
    failed: "crit",
};
const LIBELLES: any = {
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
    deploying: "Déploiement",
    failed: "Échec",
};
export default function BadgeStatut({ statut }: any) {
    return <span className={`pastille pastille-${TONS[statut] ?? "neutre"}`}>{LIBELLES[statut] ?? statut}</span>;
}
