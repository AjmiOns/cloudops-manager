"use client";
import { ChevronDown, LogOut, UserRound } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { deconnexion } from "@/actions/auth";
import { LIBELLES_ROLES } from "@/lib/roles";
function initiales(nom) {
    return nom
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((partie) => partie[0])
        .join("")
        .toUpperCase();
}
export default function MenuUtilisateur({ utilisateur }: any) {
    const [ouvert, setOuvert] = useState(false);
    const conteneur = useRef(null);
    useEffect(() => {
        if (!ouvert)
            return;
        const clicDehors = (e) => {
            if (!conteneur.current?.contains(e.target))
                setOuvert(false);
        };
        const echap = (e) => {
            if (e.key === "Escape")
                setOuvert(false);
        };
        document.addEventListener("mousedown", clicDehors);
        document.addEventListener("keydown", echap);
        return () => {
            document.removeEventListener("mousedown", clicDehors);
            document.removeEventListener("keydown", echap);
        };
    }, [ouvert]);
    return (<div ref={conteneur} className="menu-utilisateur">
      <button type="button" className="bouton-utilisateur" aria-haspopup="menu" aria-expanded={ouvert} onClick={() => setOuvert((v) => !v)}>
        <span className="avatar" aria-hidden="true">
          {initiales(utilisateur.fullName)}
        </span>
        <span className="d-none d-sm-block lh-sm">
          <span className="d-block small fw-medium">{utilisateur.fullName}</span>
          <span className="d-block text-secondary" style={{ fontSize: "0.75rem" }}>
            {LIBELLES_ROLES[utilisateur.role]}
          </span>
        </span>
        <ChevronDown size={16} className="text-secondary" aria-hidden="true"/>
      </button>

      {ouvert && (<div role="menu" className="menu-deroulant">
          <div className="px-3 py-2">
            <p className="small fw-medium mb-0 text-truncate">{utilisateur.fullName}</p>
            <p className="text-secondary mb-0 text-truncate" style={{ fontSize: "0.75rem" }}>
              {utilisateur.email}
            </p>
          </div>
          <hr className="my-1" style={{ borderColor: "var(--line)", opacity: 1 }}/>
          <Link href="/profil" role="menuitem" className="item-menu" onClick={() => setOuvert(false)}>
            <UserRound size={16} className="text-secondary" aria-hidden="true"/>
            Profil
          </Link>
          <form action={deconnexion}>
            <button role="menuitem" className="item-menu">
              <LogOut size={16} className="text-secondary" aria-hidden="true"/>
              Se déconnecter
            </button>
          </form>
        </div>)}
    </div>);
}
