import Link from "next/link";
import { notFound } from "next/navigation";
import ApiHorsService from "@/components/ApiHorsService";
import BadgeStatut from "@/components/BadgeStatut";
import BarreUsage from "@/components/BarreUsage";
import EnTetePage from "@/components/EnTetePage";
import GraphiqueMetriques from "@/components/GraphiqueMetriques";
import RafraichissementAuto from "@/components/RafraichissementAuto";
import SegmentsLiens from "@/components/SegmentsLiens";
import { ApiError, apiServeurs } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { pourcent } from "@/lib/format";
import { peut } from "@/lib/roles";
import { LIBELLES_ENV } from "@/lib/types";
export const metadata = { title: "Détail du serveur" };
const PLAGES = ["1h", "6h", "24h"];
const LIBELLES_PLAGES = { "1h": "1 heure", "6h": "6 heures", "24h": "24 heures" };
export default async function DetailServeur({ params, searchParams, }: any) {
    const session = await requireUser();
    const { serveurId } = await params;
    const { plage } = await searchParams;
    const plageValide = PLAGES.find((p) => p === plage) ?? "1h";
    let serveur, mesures;
    try {
        [serveur, mesures] = await Promise.all([
            apiServeurs.parId(serveurId, session.apiToken),
            apiServeurs.mesures(serveurId, plageValide, session.apiToken),
        ]);
    }
    catch (e) {
        if (e instanceof ApiError && e.status === 404)
            notFound(); // affiche not-found.tsx
        if (e instanceof ApiError)
            return <ApiHorsService message={e.message}/>;
        throw e;
    }
    const derniere = serveur.lastMetric;
    return (<>
      <EnTetePage titre={serveur.name} description={`${serveur.provider}, ${serveur.region}, ${LIBELLES_ENV[serveur.environment]}${serveur.project ? `, projet ${serveur.project.name}` : ""}`} actions={<>
            <BadgeStatut statut={serveur.status}/>
            {peut(session.role, "serveurs:ecrire") && (<Link href={`/serveurs/${serveur.id}/modifier`} className="btn btn-light btn-sm">
                Modifier
              </Link>)}
          </>}/>

      <div className="row g-3 mb-4">
        <div className="col-lg-4">
          <div className="card h-100">
            <div className="card-header">Fiche</div>
            <dl className="row mb-0 p-4 small">
              <dt className="col-5 text-secondary fw-normal">Adresse IP</dt>
              <dd className="col-7 font-monospace">{serveur.ip}</dd>
              <dt className="col-5 text-secondary fw-normal">vCPU</dt>
              <dd className="col-7 tabulaire">{serveur.cpu}</dd>
              <dt className="col-5 text-secondary fw-normal">Mémoire</dt>
              <dd className="col-7 tabulaire">{serveur.ram} Go</dd>
              <dt className="col-5 text-secondary fw-normal">Stockage</dt>
              <dd className="col-7 tabulaire">{serveur.storage} Go</dd>
              <dt className="col-5 text-secondary fw-normal">Disponibilité</dt>
              <dd className="col-7 tabulaire mb-0">{serveur.uptime !== undefined ? `${serveur.uptime.toFixed(2).replace(".", ",")} %` : "—"}</dd>
            </dl>
          </div>
        </div>
        <div className="col-lg-8">
          <div className="card h-100">
            <div className="card-header">Utilisation actuelle</div>
            <div className="card-body">
              {derniere ? (<div className="d-grid gap-3" style={{ gridTemplateColumns: "4rem 1fr 3.5rem", alignItems: "center" }}>
                  <span className="text-secondary">CPU</span>
                  <BarreUsage valeur={derniere.cpuUsage} etiquette="CPU"/>
                  <span className="text-end tabulaire fw-semibold">{pourcent(derniere.cpuUsage)}</span>
                  <span className="text-secondary">Mémoire</span>
                  <BarreUsage valeur={derniere.ramUsage} etiquette="Mémoire"/>
                  <span className="text-end tabulaire fw-semibold">{pourcent(derniere.ramUsage)}</span>
                </div>) : (<p className="text-secondary mb-0">Aucune mesure pour ce serveur.</p>)}
            </div>
          </div>
        </div>
      </div>

      <div className="card mb-4">
        <div className="card-header d-flex flex-wrap align-items-center justify-content-between gap-3">
          <span>Historique</span>
          <div className="d-flex align-items-center gap-3 flex-wrap">
            <RafraichissementAuto secondes={15}/>
            <SegmentsLiens libelle="Période" actif={plageValide} options={PLAGES.map((p) => ({ valeur: p, libelle: LIBELLES_PLAGES[p], href: `/serveurs/${serveur.id}?plage=${p}` }))}/>
          </div>
        </div>
        <div className="card-body">
          <GraphiqueMetriques points={mesures} seuil={90}/>
        </div>
      </div>

      <Link href="/serveurs" className="btn btn-light">
        Retour aux serveurs
      </Link>
    </>);
}
