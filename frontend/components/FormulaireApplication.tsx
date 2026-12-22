"use client";
import Link from "next/link";
import { useActionState } from "react";
import { enregistrerApplication } from "@/actions/applications";
import Champ from "@/components/Champ";
import { LIBELLES_ENV, STATUTS_APPLICATION } from "@/lib/types";
const LIBELLES_STATUT: any = { running: "En marche", stopped: "Arrêté", deploying: "Déploiement", failed: "Échec" };
function valeursInitiales(application) {
    if (!application)
        return { status: "running" };
    return {
        name: application.name,
        version: application.version,
        status: application.status,
        serverId: application.server ? String(application.server.id) : "",
        environmentId: application.environment ? String(application.environment.id) : "",
    };
}
export default function FormulaireApplication({ serveurs, environnements, application }: any) {
    const [etat, formAction, enCours] = useActionState<any, any>(enregistrerApplication, {});
    const v = etat.valeurs ?? valeursInitiales(application);
    return (<form action={formAction} className="card card-body" style={{ maxWidth: "40rem" }}>
      {etat.erreur && (<p className="alerte-erreur" role="alert">
          {etat.erreur}
        </p>)}
      {application && <input type="hidden" name="id" value={application.id}/>}

      <div className="row">
        <Champ label="Nom" id="name" className="col-md-8 mb-3">
          <input className="form-control" id="name" name="name" defaultValue={v.name} placeholder="nestjs-api"/>
        </Champ>
        <Champ label="Version" id="version" className="col-md-4 mb-3">
          <input className="form-control font-monospace" id="version" name="version" defaultValue={v.version} placeholder="1.4.2"/>
        </Champ>
        <Champ label="Serveur" id="serverId" className="col-12 mb-3">
          <select className="form-select" id="serverId" name="serverId" defaultValue={v.serverId ?? ""}>
            <option value="">Choisir un serveur</option>
            {serveurs.map((s) => (<option key={s.id} value={s.id}>
                {s.name} ({LIBELLES_ENV[s.environment]})
              </option>))}
          </select>
        </Champ>
        <Champ label="Environnement" id="environmentId" className="col-md-7 mb-3" aide="Un environnement appartient à un projet.">
          <select className="form-select" id="environmentId" name="environmentId" defaultValue={v.environmentId ?? ""}>
            <option value="">Choisir un environnement</option>
            {environnements.map((e) => (<option key={e.id} value={e.id}>
                {e.libelle}
              </option>))}
          </select>
        </Champ>
        <Champ label="Statut" id="status" className="col-md-5 mb-4">
          <select className="form-select" id="status" name="status" defaultValue={v.status}>
            {STATUTS_APPLICATION.map((s) => (<option key={s} value={s}>
                {LIBELLES_STATUT[s]}
              </option>))}
          </select>
        </Champ>
      </div>

      <div className="d-flex gap-2">
        <button className="btn btn-primary" disabled={enCours}>
          {enCours ? "Enregistrement…" : application ? "Enregistrer les modifications" : "Ajouter l'application"}
        </button>
        <Link href="/applications" className="btn btn-light">
          Annuler
        </Link>
      </div>
    </form>);
}
