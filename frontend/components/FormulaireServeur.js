"use client";
import Link from "next/link";
import { useActionState } from "react";
import { enregistrerServeur } from "@/actions/serveurs";
import Champ from "@/components/Champ";
import { ENVIRONNEMENTS, LIBELLES_ENV, STATUTS_SERVEUR } from "@/lib/types";
const LIBELLES_STATUT = { running: "En marche", stopped: "Arrêté", maintenance: "Maintenance", error: "Erreur" };
const FOURNISSEURS = ["OVH", "AWS", "Scaleway", "Hetzner", "Azure", "Google Cloud"];
function valeursInitiales(serveur) {
    if (!serveur)
        return { environment: "dev", status: "running" };
    return {
        name: serveur.name,
        provider: serveur.provider,
        region: serveur.region,
        ip: serveur.ip,
        cpu: String(serveur.cpu),
        ram: String(serveur.ram),
        storage: String(serveur.storage),
        environment: serveur.environment,
        status: serveur.status,
        projectId: serveur.project ? String(serveur.project.id) : "",
    };
}
// serveur = undefined en création, serveur existant en modification.
export default function FormulaireServeur({ projets, serveur }) {
    const [etat, formAction, enCours] = useActionState(enregistrerServeur, {});
    const v = etat.valeurs ?? valeursInitiales(serveur); // après une erreur : on réaffiche la saisie
    return (<form action={formAction} className="card card-body" style={{ maxWidth: "46rem" }}>
      {etat.erreur && (<p className="alerte-erreur" role="alert">
          {etat.erreur}
        </p>)}
      {serveur && <input type="hidden" name="id" value={serveur.id}/>}

      <div className="row">
        <Champ label="Nom" id="name" className="col-md-6 mb-3">
          <input className="form-control" id="name" name="name" defaultValue={v.name} placeholder="web-prod-01"/>
        </Champ>
        <Champ label="Fournisseur" id="provider" className="col-md-6 mb-3">
          <input className="form-control" id="provider" name="provider" list="fournisseurs" defaultValue={v.provider}/>
          <datalist id="fournisseurs">
            {FOURNISSEURS.map((f) => (<option key={f} value={f}/>))}
          </datalist>
        </Champ>
        <Champ label="Région" id="region" className="col-md-6 mb-3">
          <input className="form-control" id="region" name="region" defaultValue={v.region} placeholder="eu-west-3"/>
        </Champ>
        <Champ label="Adresse IP" id="ip" className="col-md-6 mb-3">
          <input className="form-control font-monospace" id="ip" name="ip" defaultValue={v.ip} placeholder="203.0.113.10"/>
        </Champ>
        <Champ label="vCPU" id="cpu" className="col-md-4 mb-3">
          <input className="form-control" id="cpu" name="cpu" type="number" min={1} defaultValue={v.cpu}/>
        </Champ>
        <Champ label="Mémoire (Go)" id="ram" className="col-md-4 mb-3">
          <input className="form-control" id="ram" name="ram" type="number" min={1} defaultValue={v.ram}/>
        </Champ>
        <Champ label="Stockage (Go)" id="storage" className="col-md-4 mb-3">
          <input className="form-control" id="storage" name="storage" type="number" min={1} defaultValue={v.storage}/>
        </Champ>
        <Champ label="Environnement" id="environment" className="col-md-6 mb-3">
          <select className="form-select" id="environment" name="environment" defaultValue={v.environment}>
            {ENVIRONNEMENTS.map((e) => (<option key={e} value={e}>
                {LIBELLES_ENV[e]}
              </option>))}
          </select>
        </Champ>
        <Champ label="Statut" id="status" className="col-md-6 mb-3">
          <select className="form-select" id="status" name="status" defaultValue={v.status}>
            {STATUTS_SERVEUR.map((s) => (<option key={s} value={s}>
                {LIBELLES_STATUT[s]}
              </option>))}
          </select>
        </Champ>
        <Champ label="Projet" id="projectId" className="col-12 mb-4">
          <select className="form-select" id="projectId" name="projectId" defaultValue={v.projectId ?? ""}>
            <option value="">Aucun projet</option>
            {projets.map((p) => (<option key={p.id} value={p.id}>
                {p.name}
              </option>))}
          </select>
        </Champ>
      </div>

      <div className="d-flex gap-2">
        <button className="btn btn-primary" disabled={enCours}>
          {enCours ? "Enregistrement…" : serveur ? "Enregistrer les modifications" : "Créer le serveur"}
        </button>
        <Link href="/serveurs" className="btn btn-light">
          Annuler
        </Link>
      </div>
    </form>);
}
