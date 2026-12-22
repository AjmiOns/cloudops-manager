"use client";
import { Eye, EyeOff } from "lucide-react";
import { useActionState, useState } from "react";
// Sert à l'inscription (séance 2) et à la connexion (séance 3).
export default function FormulaireAuth({ action, libelle, inscription = false, suite = "" }: any) {
    // etat = valeur renvoyée par la Server Action ; enCours = true pendant l'envoi
    const [etat, formAction, enCours] = useActionState<any, any>(action, {});
    const [visible, setVisible] = useState(false);
    return (<form action={formAction}>
      {etat?.erreur && (<p className="alerte-erreur" role="alert">
          {etat.erreur}
        </p>)}
      <input type="hidden" name="suite" value={suite}/>

      {inscription && (<div className="mb-3">
          <label className="form-label" htmlFor="fullName">
            Nom complet
          </label>
          <input className="form-control" id="fullName" name="fullName" maxLength={60} autoComplete="name" required/>
        </div>)}

      <div className="mb-3">
        <label className="form-label" htmlFor="email">
          Adresse e-mail
        </label>
        <input className="form-control" id="email" name="email" type="email" autoComplete="email" required/>
      </div>

      <div className="mb-4">
        <label className="form-label" htmlFor="password">
          Mot de passe
        </label>
        <div className="champ-mdp">
          <input className="form-control" id="password" name="password" type={visible ? "text" : "password"} autoComplete={inscription ? "new-password" : "current-password"} required/>
          <button type="button" onClick={() => setVisible((v) => !v)} aria-label={visible ? "Masquer le mot de passe" : "Afficher le mot de passe"} aria-pressed={visible}>
            {visible ? <EyeOff size={16} aria-hidden="true"/> : <Eye size={16} aria-hidden="true"/>}
          </button>
        </div>
        {inscription && <div className="form-text">Au moins 8 caractères.</div>}
      </div>

      <button className="btn btn-primary w-100" style={{ height: "2.5rem" }} disabled={enCours}>
        {enCours ? "Un instant…" : libelle}
      </button>
    </form>);
}
