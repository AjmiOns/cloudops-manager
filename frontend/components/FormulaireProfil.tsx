"use client";
import { useActionState } from "react";
import { modifierProfil } from "@/actions/profil";
import Champ from "@/components/Champ";
export default function FormulaireProfil({ fullName }: any) {
    const [etat, formAction, enCours] = useActionState<any, any>(modifierProfil, {});
    const v = etat.valeurs ?? { fullName };
    return (<form action={formAction} className="card card-body" style={{ maxWidth: "36rem" }}>
      <h2 className="h6 mb-3">Modifier mes informations</h2>
      {etat.erreur && (<p className="alerte-erreur" role="alert">
          {etat.erreur}
        </p>)}
      {etat.ok && (<p className="small text-success" role="status">
          Profil mis à jour.
        </p>)}

      <Champ label="Nom complet" id="fullName">
        <input className="form-control" id="fullName" name="fullName" defaultValue={v.fullName} autoComplete="name"/>
      </Champ>
      <div className="row">
        <Champ label="Nouveau mot de passe" id="password" className="col-md-6 mb-3" aide="Laisse vide pour ne pas le changer.">
          <input className="form-control" id="password" name="password" type="password" autoComplete="new-password"/>
        </Champ>
        <Champ label="Confirmation" id="confirmation" className="col-md-6 mb-3">
          <input className="form-control" id="confirmation" name="confirmation" type="password" autoComplete="new-password"/>
        </Champ>
      </div>
      <div>
        <button className="btn btn-primary" disabled={enCours}>
          {enCours ? "Enregistrement…" : "Enregistrer"}
        </button>
      </div>
    </form>);
}
