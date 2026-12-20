const BASE = process.env.API_URL ?? "http://localhost:3001";
export class ApiError extends Error {
    status;
    constructor(message, status) {
        super(message);
        this.status = status;
    }
}
// Une seule fonction pour tous les appels vers l'API.
async function appel(chemin, { methode = "GET", corps, token } = {}) {
    let reponse;
    try {
        reponse = await fetch(BASE + chemin, {
            method: methode,
            headers: {
                ...(corps !== undefined ? { "Content-Type": "application/json" } : {}),
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
            body: corps !== undefined ? JSON.stringify(corps) : undefined,
            cache: "no-store", // données toujours fraîches
        });
    }
    catch {
        throw new ApiError("L'API est injoignable (" + BASE + ").", 0);
    }
    // Certaines réponses (DELETE) peuvent avoir un corps vide.
    const texte = await reponse.text();
    let donnees = null;
    try {
        donnees = texte ? JSON.parse(texte) : null;
    }
    catch {
        donnees = texte;
    }
    if (!reponse.ok) {
        // NestJS renvoie { statusCode, message, error } ; message peut être un tableau.
        const corpsErreur = donnees;
        const brut = corpsErreur?.message ?? corpsErreur?.error ?? reponse.statusText;
        const message = Array.isArray(brut) ? brut.join(" ") : String(brut);
        throw new ApiError(message, reponse.status);
    }
    return donnees;
}
export const apiAuth = {
    // signup ne renvoie pas de jeton : l'utilisateur se connecte ensuite.
    inscription: (corps) => appel("/auth/signup", { methode: "POST", corps }),
    connexion: (corps) => appel("/auth/signin", { methode: "POST", corps }),
};
export const apiServeurs = {
    tous: (token) => appel("/servers", { token }),
    parId: (id, token) => appel(`/servers/${id}`, { token }),
    mesures: (id, plage, token) => appel(`/servers/${id}/metrics?range=${plage}`, { token }),
    creer: (corps, token) => appel("/servers", { methode: "POST", corps, token }),
    modifier: (id, corps, token) => appel(`/servers/${id}`, { methode: "PATCH", corps, token }),
    supprimer: (id, token) => appel(`/servers/${id}`, { methode: "DELETE", token }),
};
export const apiApplications = {
    toutes: (token) => appel("/applications", { token }),
    parId: (id, token) => appel(`/applications/${id}`, { token }),
    creer: (corps, token) => appel("/applications", { methode: "POST", corps, token }),
    modifier: (id, corps, token) => appel(`/applications/${id}`, { methode: "PATCH", corps, token }),
    supprimer: (id, token) => appel(`/applications/${id}`, { methode: "DELETE", token }),
};
export const apiProjets = {
    tous: (token) => appel("/projects", { token }),
    parId: (id, token) => appel(`/projects/${id}`, { token }),
    creer: (corps, token) => appel("/projects", { methode: "POST", corps, token }),
    modifier: (id, corps, token) => appel(`/projects/${id}`, { methode: "PATCH", corps, token }),
    supprimer: (id, token) => appel(`/projects/${id}`, { methode: "DELETE", token }),
    ajouterEnvironnement: (id, corps, token) => appel(`/projects/${id}/environments`, { methode: "POST", corps, token }),
    supprimerEnvironnement: (envId, token) => appel(`/environments/${envId}`, { methode: "DELETE", token }),
};
export const apiEquipes = {
    toutes: (token) => appel("/teams", { token }),
    creer: (corps, token) => appel("/teams", { methode: "POST", corps, token }),
    supprimer: (id, token) => appel(`/teams/${id}`, { methode: "DELETE", token }),
    ajouterMembre: (id, userId, token) => appel(`/teams/${id}/members`, { methode: "POST", corps: { userId }, token }),
    retirerMembre: (id, userId, token) => appel(`/teams/${id}/members/${userId}`, { methode: "DELETE", token }),
};
export const apiSeuils = {
    tous: (token) => appel("/alert-rules", { token }),
    parId: (id, token) => appel(`/alert-rules/${id}`, { token }),
    creer: (corps, token) => appel("/alert-rules", { methode: "POST", corps, token }),
    modifier: (id, corps, token) => appel(`/alert-rules/${id}`, { methode: "PATCH", corps, token }),
    supprimer: (id, token) => appel(`/alert-rules/${id}`, { methode: "DELETE", token }),
};
export const apiComptes = {
    tous: (token) => appel("/users", { token }),
    changerRole: (id, role, token) => appel(`/users/${id}/role`, { methode: "PATCH", corps: { role }, token }),
    supprimer: (id, token) => appel(`/users/${id}`, { methode: "DELETE", token }),
    modifierProfil: (corps, token) => appel("/users/me", { methode: "PATCH", corps, token }),
};
export const apiAlertes = {
    toutes: (token) => appel("/alerts", { token }),
    acquitter: (id, token) => appel(`/alerts/${id}/acknowledge`, { methode: "PATCH", token }),
    resoudre: (id, token) => appel(`/alerts/${id}/resolve`, { methode: "PATCH", token }),
};
export const apiMetriques = {
    // Moyenne CPU / RAM de la flotte (ou d'un environnement) sur une plage.
    moyenne: (plage, environnement, token) => appel(`/metrics/average?range=${plage}${environnement ? `&environment=${environnement}` : ""}`, { token }),
};
