"use client";
import { Bell, Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import MenuUtilisateur from "@/components/MenuUtilisateur";
import { trouverPage } from "@/lib/navigation";
export default function BarreHaute({ utilisateur, nbAlertes, onMenu }: any) {
    const page = trouverPage(usePathname());
    return (<header className="barre-haute">
      <button type="button" className="btn btn-light btn-sm d-lg-none" aria-label="Ouvrir la navigation" onClick={onMenu}>
        <Menu size={18} aria-hidden="true"/>
      </button>

      {page && (<p className="fil d-none d-sm-block">
          {page.groupe}
          <span className="sep" aria-hidden="true">
            /
          </span>
          <strong>{page.libelle}</strong>
        </p>)}

      <div className="flex-grow-1"/>

      <Link href="/alertes" className="cloche" aria-label={nbAlertes > 0 ? `Alertes (${nbAlertes} actives)` : "Alertes"}>
        <Bell size={18} aria-hidden="true"/>
        {nbAlertes > 0 && <span className="point"/>}
      </Link>

      <MenuUtilisateur utilisateur={utilisateur}/>
    </header>);
}
