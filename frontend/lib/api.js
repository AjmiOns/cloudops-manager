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
    supprimer: (id, token) => appel(`/servers/${id}`, { methode: "DELETE", token }),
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
