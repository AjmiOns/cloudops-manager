export const GROUPES_NAV = [
    { libelle: "Vue d'ensemble", items: [{ href: "/", libelle: "Tableau de bord", icone: "dashboard" }] },
    {
        libelle: "Infrastructure",
        items: [
            { href: "/projets", libelle: "Projets", icone: "projets" },
            { href: "/equipes", libelle: "Équipes", icone: "equipes" },
            { href: "/serveurs", libelle: "Serveurs", icone: "serveurs" },
            { href: "/applications", libelle: "Applications", icone: "applications" },
        ],
    },
    {
        libelle: "Exploitation",
        items: [
            { href: "/monitoring", libelle: "Monitoring", icone: "monitoring" },
            { href: "/alertes", libelle: "Alertes", icone: "alertes" },
            { href: "/seuils", libelle: "Seuils d'alerte", icone: "seuils", droit: "seuils:ecrire" },
        ],
    },
    { libelle: "Administration", items: [{ href: "/utilisateurs", libelle: "Utilisateurs", icone: "utilisateurs", droit: "utilisateurs:gerer" }] },
];
export function pageActive(pathname, href) {
    return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");
}
// Pour le fil d'Ariane de la barre du haut.
export function trouverPage(pathname) {
    for (const groupe of GROUPES_NAV) {
        for (const item of groupe.items) {
            if (pageActive(pathname, item.href))
                return { groupe: groupe.libelle, libelle: item.libelle };
        }
    }
    if (pathname.startsWith("/profil"))
        return { groupe: "Compte", libelle: "Profil" };
    return null;
}
