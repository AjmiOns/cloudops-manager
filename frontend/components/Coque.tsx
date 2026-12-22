"use client";
import { useState } from "react";
import BarreHaute from "@/components/BarreHaute";
import BarreLaterale from "@/components/BarreLaterale";
// Client Component : il garde l'état du tiroir de navigation sur mobile.
// Les pages (children) restent des Server Components.
export default function Coque({ utilisateur, nbAlertes, children }: any) {
    const [ouvert, setOuvert] = useState(false);
    return (<div className="coque">
      <BarreLaterale role={utilisateur.role} nbAlertes={nbAlertes} ouverte={ouvert} onNavigation={() => setOuvert(false)}/>
      <div className="zone">
        <BarreHaute utilisateur={utilisateur} nbAlertes={nbAlertes} onMenu={() => setOuvert(true)}/>
        <main className="zone-contenu">
          <div className="contenu-max">{children}</div>
        </main>
      </div>
    </div>);
}
