export const LIBELLES_ROLES: any = {
    admin: "Administrateur",
    devops: "DevOps",
    viewer: "Lecteur",
};
// Une seule table décide ce que chaque rôle peut faire dans l'interface.
// Elle ne protège que l'affichage : c'est l'API (Guards NestJS) qui fait foi.
export const DROITS: any = {
    "utilisateurs:gerer": { libelle: "Gérer les utilisateurs et les rôles", roles: ["admin"] },
    "projets:ecrire": { libelle: "Créer et modifier projets, équipes, environnements", roles: ["admin"] },
    "serveurs:ecrire": { libelle: "Créer, modifier et supprimer des serveurs", roles: ["admin", "devops"] },
    "applications:ecrire": { libelle: "Créer et modifier des applications", roles: ["admin", "devops"] },
    "seuils:ecrire": { libelle: "Configurer les seuils d'alerte", roles: ["admin", "devops"] },
    "alertes:traiter": { libelle: "Acquitter et résoudre les alertes", roles: ["admin", "devops"] },
};
export const TOUS_LES_DROITS = Object.keys(DROITS);
export function peut(role, droit) {
    if (!role)
        return false;
    return DROITS[droit].roles.includes(role);
}
