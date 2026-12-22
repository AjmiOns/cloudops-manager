// Types du domaine : ils reprennent le diagramme de classes du sujet.
// Les noms de champs sont ceux de l'API (en anglais) ; à garder alignés avec les DTO NestJS.
export const ENVIRONNEMENTS: any = ["dev", "staging", "prod"];
export const LIBELLES_ENV: any = {
    dev: "Développement",
    staging: "Préproduction",
    prod: "Production",
    none: "Non défini",
};
export const STATUTS_SERVEUR: any = ["running", "stopped", "maintenance", "error"];
export const GRAVITES = ["info", "warning", "critical"];
export const STATUTS_ALERTE: any = ["active", "acknowledged", "resolved"];
export const STATUTS_APPLICATION: any = ["running", "stopped", "deploying", "failed"];
export const METRIQUES = ["cpu", "ram"];
export const LIBELLES_METRIQUES: any = { cpu: "CPU", ram: "Mémoire" };
