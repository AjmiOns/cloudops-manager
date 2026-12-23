import { Activity, AppWindow, BellRing, Server as IconeServeur } from "lucide-react";
import Link from "next/link";
import ApiHorsService from "@/components/ApiHorsService";
import BadgeStatut from "@/components/BadgeStatut";
import BarreRepartition from "@/components/BarreRepartition";
import BarreUsage from "@/components/BarreUsage";
import CarteStat from "@/components/CarteStat";
import EnTetePage from "@/components/EnTetePage";
import GraphiqueMetriques from "@/components/GraphiqueMetriques";
import RafraichissementAuto from "@/components/RafraichissementAuto";
import SegmentsLiens from "@/components/SegmentsLiens";
import StatsAvancees from "@/components/StatsAvancees";
import { ApiError, apiAlertes, apiMetriques, apiServeurs } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { ilYa, pourcent } from "@/lib/format";
import { ENVIRONNEMENTS, LIBELLES_ENV } from "@/lib/types";
export const metadata = { title: "Tableau de bord" };
const PLAGES = ["1h", "6h", "24h"];
const LIBELLES_PLAGES = { "1h": "1 heure", "6h": "6 heures", "24h": "24 heures" };
// Les filtres vivent dans l'URL : /?env=prod&plage=6h
function lien(env, plage) {
    const q = new URLSearchParams();
    if (env)
        q.set("env", env);
    if (plage !== "1h")
        q.set("plage", plage);
    const texte = q.toString();
    return texte ? `/?${texte}` : "/";
}
export default async function Dashboard({ searchParams }: any) {
    const session = await requireUser();
    const { env, plage } = await searchParams;
    const environnement = ENVIRONNEMENTS.find((e) => e === env) ?? "";
    const plageValide = PLAGES.find((p) => p === plage) ?? "1h";
    let serveurs, alertes, mesures;
    try {
        // Trois appels indépendants : en parallèle plutôt qu'en série.
        [serveurs, alertes, mesures] = await Promise.all([
            apiServeurs.tous(session.apiToken),
            apiAlertes.toutes(session.apiToken),
            apiMetriques.moyenne(plageValide, environnement, session.apiToken),
        ]);
    }
    catch (e) {
        if (e instanceof ApiError)
            return <ApiHorsService message={e.message}/>;
        throw e;
    }
    const perimetre = environnement ? serveurs.filter((s) => s.environments.includes(environnement)) : serveurs;
    const ids = new Set(perimetre.map((s) => s.id));
    const alertesPerimetre = alertes.filter((a) => !environnement || (a.server && ids.has(a.server.id)));
    const actives = alertesPerimetre.filter((a) => a.status === "active");
    const critiques = actives.filter((a) => a.severity === "critical").length;
    const nb = (statut) => perimetre.filter((s) => s.status === statut).length;
    const appsTotal = perimetre.reduce((t, s) => t + (s.apps?.total ?? 0), 0);
    const appsEnMarche = perimetre.reduce((t, s) => t + (s.apps?.running ?? 0), 0);
    const disponibilite = perimetre.length ? perimetre.reduce((t, s) => t + (s.uptime ?? 100), 0) / perimetre.length : 0;
    const plusCharges = perimetre
        .filter((s) => s.status === "running" && s.lastMetric)
        .toSorted((a, b) => (b.lastMetric?.cpuUsage ?? 0) - (a.lastMetric?.cpuUsage ?? 0))
        .slice(0, 5);
    const recentes = alertesPerimetre.toSorted((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6);
    const optionsEnv = [
        { valeur: "", libelle: "Tous", href: lien("", plageValide) },
        ...ENVIRONNEMENTS.map((e) => ({ valeur: e, libelle: LIBELLES_ENV[e], href: lien(e, plageValide) })),
    ];
    const optionsPlage = PLAGES.map((p) => ({ valeur: p, libelle: LIBELLES_PLAGES[p], href: lien(environnement, p) }));
    return (<>
      <EnTetePage titre="Tableau de bord" description="L'état de vos serveurs, applications et alertes en un coup d'œil." actions={<>
            <RafraichissementAuto secondes={15}/>
            <SegmentsLiens libelle="Environnement" options={optionsEnv} actif={environnement}/>
          </>}/>

      <section aria-label="Chiffres clés" className="row g-3 mb-4">
        <div className="col-sm-6 col-xl-3">
          <CarteStat titre="Serveurs" valeur={perimetre.length} icone={IconeServeur}>
            <div className="mb-2">
              <BarreRepartition segments={[
            { valeur: nb("running"), libelle: "en marche", classe: "bg-ok" },
            { valeur: nb("maintenance"), libelle: "en maintenance", classe: "bg-avert" },
            { valeur: nb("stopped"), libelle: "arrêtés", classe: "bg-neutre" },
            { valeur: nb("error"), libelle: "en erreur", classe: "bg-crit" },
        ]}/>
            </div>
            {nb("running")} en marche
            {nb("maintenance") > 0 && `, ${nb("maintenance")} en maintenance`}
            {nb("stopped") > 0 && `, ${nb("stopped")} arrêté(s)`}
            {nb("error") > 0 && `, ${nb("error")} en erreur`}
          </CarteStat>
        </div>
        <div className="col-sm-6 col-xl-3">
          <CarteStat titre="Alertes actives" valeur={actives.length} icone={BellRing} ton={critiques > 0 ? "crit" : "ok"}>
            {actives.length === 0 ? "Rien à traiter." : `${critiques} critique(s), ${actives.length - critiques} autre(s)`}
          </CarteStat>
        </div>
        <div className="col-sm-6 col-xl-3">
          <CarteStat titre="Applications" valeur={appsTotal} icone={AppWindow}>
            <div className="mb-2">
              <BarreUsage valeur={appsTotal ? (appsEnMarche / appsTotal) * 100 : 0} etiquette="Applications en marche"/>
            </div>
            {appsEnMarche} sur {appsTotal} en marche
          </CarteStat>
        </div>
        <div className="col-sm-6 col-xl-3">
          <CarteStat titre="Disponibilité moyenne" valeur={`${disponibilite.toFixed(2).replace(".", ",")} %`} icone={Activity} ton={disponibilite >= 99.5 ? "ok" : disponibilite >= 98 ? "warn" : "crit"}>
            Sur les serveurs sélectionnés.
          </CarteStat>
        </div>
      </section>

      <StatsAvancees serveurs={perimetre} alertes={alertesPerimetre}/>

      <div className="row g-4 mb-4">
        <div className="col-xl-8">
          <div className="card h-100">
            <div className="card-header d-flex flex-wrap align-items-center justify-content-between gap-3">
              <span>CPU et mémoire</span>
              <SegmentsLiens libelle="Période" options={optionsPlage} actif={plageValide}/>
            </div>
            <div className="card-body">
              <GraphiqueMetriques points={mesures} seuil={90}/>
            </div>
          </div>
        </div>

        <div className="col-xl-4">
          <div className="card h-100">
            <div className="card-header">
              Serveurs les plus chargés
              <p className="text-secondary small fw-normal mb-0">Serveurs en marche, CPU décroissant.</p>
            </div>
            {plusCharges.length === 0 ? (<div className="card-body text-secondary small">Aucun serveur en marche dans cet environnement.</div>) : (<ul className="list-unstyled mb-0">
                {plusCharges.map((s) => (<li key={s.id} className="px-4 py-3" style={{ borderTop: "1px solid var(--line)" }}>
                    <div className="d-flex justify-content-between align-items-baseline gap-2">
                      <Link href={`/serveurs/${s.id}`} className="font-monospace small fw-medium text-decoration-none text-truncate">
                        {s.name}
                      </Link>
                      <span className="text-secondary" style={{ fontSize: "0.75rem" }}>
                        {[...new Set<string>(s.environments.filter(Boolean))].map((e) => LIBELLES_ENV[e]).join(", ")}
                      </span>
                    </div>
                    <div className="d-grid mt-2 small" style={{ gridTemplateColumns: "2.25rem 1fr 2.75rem", columnGap: "0.75rem", rowGap: "0.4rem", alignItems: "center" }}>
                      <span className="text-secondary">CPU</span>
                      <BarreUsage valeur={s.lastMetric?.cpuUsage ?? 0} etiquette={`CPU de ${s.name}`}/>
                      <span className={`text-end tabulaire fw-medium ${(s.lastMetric?.cpuUsage ?? 0) >= 90 ? "text-crit" : ""}`}>
                        {pourcent(s.lastMetric?.cpuUsage ?? 0)}
                      </span>
                      <span className="text-secondary">RAM</span>
                      <BarreUsage valeur={s.lastMetric?.ramUsage ?? 0} etiquette={`Mémoire de ${s.name}`}/>
                      <span className="text-end tabulaire fw-medium">{pourcent(s.lastMetric?.ramUsage ?? 0)}</span>
                    </div>
                  </li>))}
              </ul>)}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header d-flex align-items-center justify-content-between gap-3">
          <span>Alertes récentes</span>
          <Link href="/alertes" className="small fw-medium">
            Voir toutes les alertes
          </Link>
        </div>
        {recentes.length === 0 ? (<div className="card-body text-secondary small">Aucune alerte dans cet environnement.</div>) : (<div className="table-responsive">
            <table className="table align-middle">
              <thead>
                <tr>
                  <th>Gravité</th>
                  <th>Alerte</th>
                  <th>Serveur</th>
                  <th>Environnement</th>
                  <th>Déclenchée</th>
                  <th>Statut</th>
                </tr>
              </thead>
              <tbody>
                {recentes.map((a) => (<tr key={a.id}>
                    <td>
                      <BadgeStatut statut={a.severity}/>
                    </td>
                    <td className="fw-medium">{a.message}</td>
                    <td className="font-monospace small">{a.server?.name ?? "—"}</td>
                    <td className="text-secondary small">{a.server ? LIBELLES_ENV[a.server.environment] : "—"}</td>
                    <td className="text-secondary small text-nowrap tabulaire">{ilYa(a.createdAt)}</td>
                    <td>
                      <BadgeStatut statut={a.status}/>
                    </td>
                  </tr>))}
              </tbody>
            </table>
          </div>)}
      </div>
    </>);
}
