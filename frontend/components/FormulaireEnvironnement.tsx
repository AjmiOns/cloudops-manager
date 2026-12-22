"use client";
import { useActionState } from "react";
import { ajouterEnvironnement } from "@/actions/projets";
import { ENVIRONNEMENTS, LIBELLES_ENV } from "@/lib/types";
export default function FormulaireEnvironnement({ projetId }: any) {
    const [etat, formAction, enCours] = useActionState<any, any>(ajouterEnvironnement, {});
    const v = etat.ok ? {} : (etat.valeurs ?? {});
    return (<form action={formAction} className="px-4 py-3" style={{ borderTop: "1px solid var(--line)" }}>
      {etat.erreur && (<p className="alerte-erreur" role="alert">
          {etat.erreur}
        </p>)}
      {etat.ok && <p className="small text-success mb-2">Environnement ajouté.</p>}
      <input type="hidden" name="projetId" value={projetId}/>
      <div className="row g-2 align-items-end">
        <div className="col-sm-5">
          <label className="form-label" htmlFor="env-nom">
            Nom
          </label>
          <input className="form-control" id="env-nom" name="name" defaultValue={v.name} placeholder="Recette"/>
        </div>
        <div className="col-sm-4">
          <label className="form-label" htmlFor="env-type">
            Type
          </label>
          <select className="form-select" id="env-type" name="type" defaultValue={v.type ?? "dev"}>
            {ENVIRONNEMENTS.map((e) => (<option key={e} value={e}>
                {LIBELLES_ENV[e]}
              </option>))}
          </select>
        </div>
        <div className="col-sm-3">
          <button className="btn btn-primary w-100" disabled={enCours}>
            Ajouter
          </button>
        </div>
      </div>
    </form>);
}
