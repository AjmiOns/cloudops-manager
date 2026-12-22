"use client";
import { Activity, AppWindow, BellRing, FolderKanban, LayoutDashboard, Server, SlidersHorizontal, Users, UsersRound, } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import LogoMark from "@/components/LogoMark";
import { GROUPES_NAV, pageActive } from "@/lib/navigation";
import { peut } from "@/lib/roles";
const ICONES = {
    dashboard: LayoutDashboard,
    projets: FolderKanban,
    equipes: UsersRound,
    serveurs: Server,
    applications: AppWindow,
    monitoring: Activity,
    alertes: BellRing,
    seuils: SlidersHorizontal,
    utilisateurs: Users,
};
export default function BarreLaterale({ role, nbAlertes, ouverte, onNavigation, }: any) {
    const pathname = usePathname();
    return (<>
      {ouverte && <div className="voile" onClick={onNavigation} aria-hidden="true"/>}
      <aside className={`barre-laterale${ouverte ? " ouverte" : ""}`}>
        <Link href="/" className="marque" onClick={onNavigation}>
          <LogoMark taille={24} className="text-glow"/>
          CloudOps
        </Link>

        <nav aria-label="Navigation principale">
          {GROUPES_NAV.map((groupe) => {
            const items = groupe.items.filter((item) => !item.droit || peut(role, item.droit));
            if (items.length === 0)
                return null;
            return (<div key={groupe.libelle} className="groupe-nav">
                <p className="groupe-titre">{groupe.libelle}</p>
                <ul>
                  {items.map((item) => {
                    const Icone = ICONES[item.icone];
                    const actif = pageActive(pathname, item.href);
                    return (<li key={item.href}>
                        <Link href={item.href} onClick={onNavigation} aria-current={actif ? "page" : undefined} className={`lien-nav${actif ? " actif" : ""}`}>
                          <Icone size={16} aria-hidden="true"/>
                          {item.libelle}
                          {item.icone === "alertes" && nbAlertes > 0 && <span className="badge text-bg-danger ms-auto">{nbAlertes}</span>}
                        </Link>
                      </li>);
                })}
                </ul>
              </div>);
        })}
        </nav>

        <div className="pied-barre">CloudOps Manager, console v0.1</div>
      </aside>
    </>);
}
