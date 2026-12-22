"use client";
import { useActionState } from "react";
import { creerEquipe } from "@/actions/equipes";
export default function FormulaireEquipe() {
    const [etat, formAction, enCours] = useActionState<any, any>(creerEquipe, {});
    return (<form action={formAction} className="card card-body mb-4">
      {etat.erreur && (<p className="alerte-erreur" role="alert">
          {etat.erreur}
        </p>)}
      {etat.ok && <p className="small text-success mb-2">Équipe créée.</p>}
      <div className="row g-2 align-items-end">
        <div className="col-sm-8 col-md-6">
          <label className="form-label" htmlFor="equipe-nom">
            Nouvelle équipe
          </label>
          <input className="form-control" id="equipe-nom" name="name" defaultValue={etat.ok ? "" : etat.valeurs?.name} placeholder="Équipe Sécurité"/>
        </div>
        <div className="col-sm-4 col-md-3">
          <button className="btn btn-primary w-100" disabled={enCours}>
            Créer l&apos;équipe
          </button>
        </div>
      </div>
    </form>);
}
