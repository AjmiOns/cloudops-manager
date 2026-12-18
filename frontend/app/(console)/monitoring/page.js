import Link from "next/link";
import ApiHorsService from "@/components/ApiHorsService";
import BadgeStatut from "@/components/BadgeStatut";
import BarreUsage from "@/components/BarreUsage";
import EnTetePage from "@/components/EnTetePage";
import RafraichissementAuto from "@/components/RafraichissementAuto";
import { ApiError, apiServeurs } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { pourcent } from "@/lib/format";
export const metadata = { title: "Monitoring" };
export default async function Monitoring() {
    const session = await requireUser();
    let serveurs;
    try {
        serveurs = await apiServeurs.tous(session.apiToken);
    }
    catch (e) {
        if (e instanceof ApiError)
            return <ApiHorsService message={e.message}/>;
        throw e;
    }
    return (<>
      <EnTetePage titre="Monitoring" description="Dernière mesure de chaque serveur. Cliquez sur un serveur pour voir son historique." actions={<RafraichissementAuto secondes={10}/>}/>

      <div className="card">
        <div className="table-responsive">
          <table className="table align-middle mb-0">
            <thead>
              <tr>
                <th>Serveur</th>
                <th>Statut</th>
                <th style={{ width: "28%" }}>CPU</th>
                <th style={{ width: "28%" }}>Mémoire</th>
                <th>Disponibilité</th>
              </tr>
            </thead>
            <tbody>
              {serveurs.map((s) => (<tr key={s.id}>
                  <td>
                    <Link href={`/serveurs/${s.id}`} className="font-monospace small fw-medium text-decoration-none">
                      {s.name}
                    </Link>
                  </td>
                  <td>
                    <BadgeStatut statut={s.status}/>
                  </td>
                  <td>
                    <div className="small tabulaire mb-1">{pourcent(s.lastMetric?.cpuUsage ?? 0)}</div>
                    <BarreUsage valeur={s.lastMetric?.cpuUsage ?? 0} etiquette={`CPU de ${s.name}`}/>
                  </td>
                  <td>
                    <div className="small tabulaire mb-1">{pourcent(s.lastMetric?.ramUsage ?? 0)}</div>
                    <BarreUsage valeur={s.lastMetric?.ramUsage ?? 0} etiquette={`Mémoire de ${s.name}`}/>
                  </td>
                  <td className="small tabulaire">{s.uptime !== undefined ? `${s.uptime.toFixed(2).replace(".", ",")} %` : "—"}</td>
                </tr>))}
            </tbody>
          </table>
        </div>
      </div>
    </>);
}
