"use client";
import Link from "next/link";
import { useActionState } from "react";
import { enregistrerProjet } from "@/actions/projets";
import Champ from "@/components/Champ";
export default function FormulaireProjet({ equipes, projet }: any) {
    const [etat, formAction, enCours] = useActionState<any, any>(enregistrerProjet, {});
    const v = etat.valeurs ?? {
        name: projet?.name ?? "",
        description: projet?.description ?? "",
        teamId: projet?.team ? String(projet.team.id) : "",
    };
    return (<form action={formAction} className="card card-body" style={{ maxWidth: "40rem" }}>
      {etat.erreur && (<p className="alerte-erreur" role="alert">
          {etat.erreur}
        </p>)}
      {projet && <input type="hidden" name="id" value={projet.id}/>}

      <Champ label="Nom du projet" id="name">
        <input className="form-control" id="name" name="name" defaultValue={v.name} placeholder="Site e-commerce"/>
      </Champ>
      <Champ label="Description" id="description">
        <textarea className="form-control" id="description" name="description" rows={3} defaultValue={v.description}/>
      </Champ>
      <Champ label="Équipe" id="teamId" className="mb-4" aide="L'équipe qui gère ce projet. Les équipes se créent dans la page Équipes.">
        <select className="form-select" id="teamId" name="teamId" defaultValue={v.teamId ?? ""}>
          <option value="">Aucune équipe</option>
          {equipes.map((e) => (<option key={e.id} value={e.id}>
              {e.name}
            </option>))}
        </select>
      </Champ>

      <div className="d-flex gap-2">
        <button className="btn btn-primary" disabled={enCours}>
          {enCours ? "Enregistrement…" : projet ? "Enregistrer les modifications" : "Créer le projet"}
        </button>
        <Link href="/projets" className="btn btn-light">
          Annuler
        </Link>
      </div>
    </form>);
}
