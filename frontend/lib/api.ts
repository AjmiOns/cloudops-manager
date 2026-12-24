import { redirect } from "next/navigation";
const BASE = process.env.API_URL ?? "http://localhost:3001";
export class ApiError extends Error {
    status;
    constructor(message, status) {
        super(message);
        this.status = status;
    }
}
// Une seule fonction pour tous les appels vers l'API.
async function appel(chemin, { methode = "GET", corps, token }: any = {}) {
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
        // 401 avec un jeton : l'API ne reconnaît plus la session (jeton expiré ou compte supprimé).
        // Sans jeton (connexion), un 401 veut juste dire « mauvais mot de passe » : on laisse passer.
        if (reponse.status === 401 && token)
            redirect("/session-expiree");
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
// Adaptation au back-end : les pages gardent leurs formats, les conversions se font ici.
// Un serveur n'a pas d'environnement côté API : on le déduit de ses applications ("none" sinon).
const avecEnv = (s) => ({ ...s, environment: s.applications?.find((a) => a.environment)?.environment ?? "none", environments: (s.applications ?? []).map((a) => a.environment) });
// L'environnement d'un serveur est déduit de ses applications : l'API ne le stocke pas.
const corpsServeur = ({ environment, ...reste }) => reste;
// Statuts d'application : l'interface dit deploying/failed, l'API dit maintenance/error.
const VERS_API = { deploying: "maintenance", failed: "error" };
const VERS_UI = { maintenance: "deploying", error: "failed" };
const corpsApplication = (c) => ({ ...c, status: VERS_API[c.status] ?? c.status });

export const apiServeurs = {
    tous: async (token) => (await appel("/servers", { token })).map(avecEnv),
    parId: async (id, token) => avecEnv(await appel(`/servers/${id}`, { token })),
    mesures: (id, plage, token) => appel(`/servers/${id}/metrics?range=${plage}`, { token }),
    creer: (corps, token) => appel("/servers", { methode: "POST", corps: corpsServeur(corps), token }),
    modifier: (id, corps, token) => appel(`/servers/${id}`, { methode: "PATCH", corps: corpsServeur(corps), token }),
    supprimer: (id, token) => appel(`/servers/${id}?force=true`, { methode: "DELETE", token }),
};
// Ajoute l'environnement du serveur aux objets qui n'ont que { id, name }.
async function completerServeurs(liste, token) {
    const serveurs = await apiServeurs.tous(token);
    return liste.map((x) => (x.server ? { ...x, server: { ...x.server, environment: serveurs.find((s) => s.id === x.server.id)?.environment ?? "none" } } : x));
}
const versUi = (a) => ({ ...a, status: VERS_UI[a.status] ?? a.status });
export const apiApplications = {
    toutes: async (token) => completerServeurs((await appel("/applications", { token })).map(versUi), token),
    parId: async (id, token) => versUi(await appel(`/applications/${id}`, { token })),
    creer: (corps, token) => appel("/applications", { methode: "POST", corps: corpsApplication(corps), token }),
    modifier: (id, corps, token) => appel(`/applications/${id}`, { methode: "PATCH", corps: corpsApplication(corps), token }),
    supprimer: (id, token) => appel(`/applications/${id}`, { methode: "DELETE", token }),
};
// L'API renvoie les projets sans leurs environnements ni le nombre de serveurs.
async function completerProjets(projets, token) {
    const [envs, serveurs] = await Promise.all([appel("/environments", { token }), appel("/servers", { token })]);
    return projets.map((p) => ({
        ...p,
        environments: envs.filter((e) => e.project?.id === p.id),
        serversCount: serveurs.filter((s) => s.project?.id === p.id).length,
    }));
}
export const apiProjets = {
    tous: async (token) => completerProjets(await appel("/projects", { token }), token),
    parId: async (id, token) => (await completerProjets([await appel(`/projects/${id}`, { token })], token))[0],
    creer: (corps, token) => appel("/projects", { methode: "POST", corps, token }),
    modifier: (id, corps, token) => appel(`/projects/${id}`, { methode: "PATCH", corps, token }),
    supprimer: (id, token) => appel(`/projects/${id}?force=true`, { methode: "DELETE", token }),
    ajouterEnvironnement: (id, corps, token) => appel("/environments", { methode: "POST", corps: { ...corps, projectId: Number(id) }, token }),
    modifierEnvironnement: (envId, corps, token) => appel(`/environments/${envId}`, { methode: "PATCH", corps, token }),
    supprimerEnvironnement: (envId, token) => appel(`/environments/${envId}?force=true`, { methode: "DELETE", token }),
};
// L'API remplace toute la liste des membres (memberIds).
async function changerMembres(id, transformer, token) {
    const equipe = await appel(`/teams/${id}`, { token });
    const memberIds = transformer(equipe.members.map((m) => m.id));
    return appel(`/teams/${id}`, { methode: "PATCH", corps: { memberIds }, token });
}
export const apiEquipes = {
    toutes: (token) => appel("/teams", { token }),
    creer: (corps, token) => appel("/teams", { methode: "POST", corps, token }),
    modifier: (id, corps, token) => appel(`/teams/${id}`, { methode: "PATCH", corps, token }),
    supprimer: (id, token) => appel(`/teams/${id}`, { methode: "DELETE", token }),
    ajouterMembre: (id, userId, token) => changerMembres(id, (ids) => [...new Set([...ids, Number(userId)])], token),
    retirerMembre: (id, userId, token) => changerMembres(id, (ids) => ids.filter((x) => x !== Number(userId)), token),
};
export const apiSeuils = {
    tous: (token) => appel("/alert-rules", { token }),
    parId: (id, token) => appel(`/alert-rules/${id}`, { token }),
    creer: (corps, token) => appel("/alert-rules", { methode: "POST", corps, token }),
    modifier: (id, corps, token) => appel(`/alert-rules/${id}`, { methode: "PATCH", corps, token }),
    supprimer: (id, token) => appel(`/alert-rules/${id}?force=true`, { methode: "DELETE", token }),
};
export const apiComptes = {
    tous: (token) => appel("/users", { token }),
    changerRole: (id, role, token) => appel(`/users/${id}`, { methode: "PATCH", corps: { role }, token }),
    supprimer: (id, token) => appel(`/users/${id}`, { methode: "DELETE", token }),
    modifierProfil: (corps, token) => appel("/auth/me", { methode: "PATCH", corps, token }),
};
export const apiAlertes = {
    toutes: async (token) => completerServeurs(await appel("/alerts", { token }), token),
    acquitter: (id, token) => appel(`/alerts/${id}/acknowledge`, { methode: "PATCH", token }),
    resoudre: (id, token) => appel(`/alerts/${id}/resolve`, { methode: "PATCH", token }),
};
export const apiDashboard = {
    resume: (plage, environnement, token) => appel(`/dashboard?range=${plage}${environnement ? `&environment=${environnement}` : ""}`, { token }),
};
export const apiMetriques = {
    // Moyenne CPU / RAM de la flotte (ou d'un environnement) sur une plage.
    moyenne: (plage, environnement, token) => appel(`/metrics/average?range=${plage}${environnement ? `&environment=${environnement}` : ""}`, { token }),
};
