import { Hammer } from "lucide-react";
import EnTetePage from "@/components/EnTetePage";
export default function PageAVenir({ titre, description, seance }) {
    return (<>
      <EnTetePage titre={titre} description={description}/>
      <div className="card text-center py-5 px-3" style={{ borderStyle: "dashed" }}>
        <span className="puce puce-defaut mx-auto mb-3" style={{ borderRadius: "50%", width: "2.75rem", height: "2.75rem" }}>
          <Hammer size={20} aria-hidden="true"/>
        </span>
        <h2 className="h5">Arrive en séance {seance}</h2>
        <p className="text-secondary small mx-auto mb-0" style={{ maxWidth: "28rem" }}>
          La route et le contrôle d&apos;accès par rôle sont déjà en place. Le contenu est réalisé dans la séance indiquée.
        </p>
      </div>
    </>);
}
