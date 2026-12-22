// Types du domaine : ils reprennent le diagramme de classes du sujet.
// Les noms de champs sont ceux de l'API (en anglais) ; à garder alignés avec les DTO NestJS.
export const ENVIRONNEMENTS = ["dev", "staging", "prod"];
export const LIBELLES_ENV = {
    dev: "Développement",
    staging: "Préproduction",
    prod: "Production",
    none: "Non défini",
};
export const STATUTS_SERVEUR = ["running", "stopped", "maintenance", "error"];
export const GRAVITES = ["info", "warning", "critical"];
export const STATUTS_ALERTE = ["active", "acknowledged", "resolved"];
export const STATUTS_APPLICATION = ["running", "stopped", "deploying", "failed"];
export const METRIQUES = ["cpu", "ram"];
export const LIBELLES_METRIQUES = { cpu: "CPU", ram: "Mémoire" };
