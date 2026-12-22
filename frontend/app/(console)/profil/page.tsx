import EnTetePage from "@/components/EnTetePage";
import { requireUser } from "@/lib/auth";
import { LIBELLES_ROLES } from "@/lib/roles";
import FormulaireProfil from "@/components/FormulaireProfil";
export const metadata = { title: "Profil" };
export default async function Profil() {
    const session = await requireUser();
    return (<>
      <EnTetePage titre="Profil" description="Vos informations personnelles et votre mot de passe."/>
      <div className="card mb-4" style={{ maxWidth: "36rem" }}>
        <div className="card-body d-flex justify-content-between align-items-center">
          <div>
            {session.fullName}
            <p className="text-secondary small fw-normal mb-0">{session.email}</p>
          </div>
          <span className="pastille pastille-neutre">{LIBELLES_ROLES[session.role]}</span>
        </div>
      </div>
      <FormulaireProfil fullName={session.fullName}/>
    </>);
}
