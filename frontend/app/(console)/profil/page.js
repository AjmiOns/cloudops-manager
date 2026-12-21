import { Check, Minus } from "lucide-react";
import EnTetePage from "@/components/EnTetePage";
import FormulaireProfil from "@/components/FormulaireProfil";
import { requireUser } from "@/lib/auth";
import { DROITS, LIBELLES_ROLES, TOUS_LES_DROITS, peut } from "@/lib/roles";
export const metadata = { title: "Profil" };
export default async function Profil() {
    const session = await requireUser();
    return (<>
      <EnTetePage titre="Profil" description="Votre compte et ce que votre rôle vous permet de faire."/>
      <div className="card mb-4" style={{ maxWidth: "36rem" }}>
        <div className="card-header d-flex justify-content-between align-items-center">
          <div>
            {session.fullName}
            <p className="text-secondary small fw-normal mb-0">{session.email}</p>
          </div>
          <span className="pastille pastille-neutre">{LIBELLES_ROLES[session.role]}</span>
        </div>
        <div className="card-body">
          <p className="fw-medium small mb-3">Ce que votre rôle permet</p>
          <ul className="list-unstyled mb-0 d-grid gap-2">
            {TOUS_LES_DROITS.map((droit) => {
            const autorise = peut(session.role, droit);
            return (<li key={droit} className={`d-flex align-items-center gap-2 small ${autorise ? "" : "text-secondary"}`}>
                  {autorise ? (<Check size={16} className="text-success" aria-hidden="true"/>) : (<Minus size={16} style={{ opacity: 0.5 }} aria-hidden="true"/>)}
                  {DROITS[droit].libelle}
                  <span className="visually-hidden">{autorise ? " (autorisé)" : " (non autorisé)"}</span>
                </li>);
        })}
          </ul>
        </div>
      </div>
      <FormulaireProfil fullName={session.fullName}/>
    </>);
}
