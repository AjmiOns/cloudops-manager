"use client";
import Link from "next/link";
import { useActionState } from "react";
import { enregistrerSeuil } from "@/actions/seuils";
import Champ from "@/components/Champ";
import { GRAVITES, LIBELLES_METRIQUES, METRIQUES } from "@/lib/types";
const LIBELLES_GRAVITE: any = { info: "Info", warning: "Avertissement", critical: "Critique" };
export default function FormulaireSeuil({ serveurs, seuil }: any) {
    const [etat, formAction, enCours] = useActionState<any, any>(enregistrerSeuil, {});
    const v = etat.valeurs ?? {
        metricType: seuil?.metricType ?? "cpu",
        threshold: seuil ? String(seuil.threshold) : "90",
        severity: seuil?.severity ?? "warning",
        serverId: seuil?.server ? String(seuil.server.id) : "",
    };
    return (<form action={formAction} className="card card-body" style={{ maxWidth: "40rem" }}>
      {etat.erreur && (<p className="alerte-erreur" role="alert">
          {etat.erreur}
        </p>)}
      {seuil && <input type="hidden" name="id" value={seuil.id}/>}

      <p className="text-secondary small">Une alerte est créée quand la mesure dépasse le seuil.</p>

      <div className="row">
        <Champ label="Métrique" id="metricType" className="col-md-6 mb-3">
          <select className="form-select" id="metricType" name="metricType" defaultValue={v.metricType}>
            {METRIQUES.map((m) => (<option key={m} value={m}>
                {LIBELLES_METRIQUES[m]}
              </option>))}
          </select>
        </Champ>
        <Champ label="Seuil (%)" id="threshold" className="col-md-6 mb-3">
          <input className="form-control" id="threshold" name="threshold" type="number" min={1} max={100} step="any" defaultValue={v.threshold}/>
        </Champ>
        <Champ label="Gravité de l'alerte" id="severity" className="col-md-6 mb-3">
          <select className="form-select" id="severity" name="severity" defaultValue={v.severity}>
            {GRAVITES.map((g) => (<option key={g} value={g}>
                {LIBELLES_GRAVITE[g]}
              </option>))}
          </select>
        </Champ>
        <Champ label="Serveur concerné" id="serverId" className="col-md-6 mb-4">
          <select className="form-select" id="serverId" name="serverId" defaultValue={v.serverId ?? ""}>
            <option value="">Choisis un serveur</option>
            {serveurs.map((s) => (<option key={s.id} value={s.id}>
                {s.name}
              </option>))}
          </select>
        </Champ>
      </div>

      <div className="d-flex gap-2">
        <button className="btn btn-primary" disabled={enCours}>
          {enCours ? "Enregistrement…" : seuil ? "Enregistrer les modifications" : "Ajouter le seuil"}
        </button>
        <Link href="/seuils" className="btn btn-light">
          Annuler
        </Link>
      </div>
    </form>);
}
