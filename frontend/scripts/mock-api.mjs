// Faux back-end NestJS pour développer le frontend avant que l'API réelle existe.
// Aucune dépendance :  npm run mock-api   (à supprimer quand la vraie API tourne)
// Il sert aussi de spécification : les formes de réponse ci-dessous sont celles que le frontend attend.
import { createServer } from "node:http";

const PORT = Number(process.env.PORT ?? 3001);
const joursAvant = (n) => new Date(Date.now() - n * 86400000).toISOString();
const minutesAvant = (n) => new Date(Date.now() - n * 60000).toISOString();
const prochainId = (liste) => liste.reduce((max, x) => Math.max(max, x.id), 0) + 1;

// ---------- utilisateurs ----------
const utilisateurs = [
  { id: 1, email: "admin@cloudops.dev", password: "Admin123!", fullName: "Admin Démo", role: "ADMIN", createdAt: joursAvant(60) },
  { id: 2, email: "devops@cloudops.dev", password: "Devops123!", fullName: "DevOps Démo", role: "DEVOPS", createdAt: joursAvant(45) },
  { id: 3, email: "viewer@cloudops.dev", password: "Viewer123!", fullName: "Lecteur Démo", role: "VIEWER", createdAt: joursAvant(30) },
  { id: 4, email: "sara.benali@cloudops.dev", password: "Sara12345!", fullName: "Sara Ben Ali", role: "VIEWER", createdAt: joursAvant(5) },
];
const ROLES = ["ADMIN", "DEVOPS", "VIEWER"];

const b64 = (valeur) => Buffer.from(JSON.stringify(valeur)).toString("base64url");
const publique = ({ password, ...utilisateur }) => utilisateur;

// Jeton façon NestJS : l'API réelle signera avec son secret ; ici la signature est factice.
function signer(u) {
  const maintenant = Math.floor(Date.now() / 1000);
  const claims = { id: u.id, email: u.email, fullName: u.fullName, role: u.role, iat: maintenant, exp: maintenant + 7 * 86400 };
  return `${b64({ alg: "none", typ: "JWT" })}.${b64(claims)}.mock`;
}

function utilisateurDepuis(req) {
  const jeton = (req.headers.authorization ?? "").replace("Bearer ", "");
  try {
    const claims = JSON.parse(Buffer.from(jeton.split(".")[1], "base64url").toString());
    if (claims.exp * 1000 < Date.now()) return null;
    return utilisateurs.find((u) => u.id === claims.id) ?? null;
  } catch {
    return null;
  }
}

// ---------- équipes, projets, environnements ----------
const equipes = [
  { id: 1, name: "Équipe Web", membres: [1, 2] },
  { id: 2, name: "Équipe Plateforme", membres: [2, 3] },
];
const projets = [
  { id: 1, name: "Site e-commerce", description: "Boutique en ligne et toute son infrastructure.", createdAt: joursAvant(50), teamId: 1 },
  { id: 2, name: "Application mobile", description: "API et services de l'application mobile.", createdAt: joursAvant(30), teamId: 2 },
  { id: 3, name: "Portail interne", description: "Intranet de l'entreprise.", createdAt: joursAvant(10), teamId: null },
];
const environnements = [
  { id: 1, projectId: 1, name: "Développement", type: "dev" },
  { id: 2, projectId: 1, name: "Préproduction", type: "staging" },
  { id: 3, projectId: 1, name: "Production", type: "prod" },
  { id: 4, projectId: 2, name: "Développement", type: "dev" },
  { id: 5, projectId: 2, name: "Production", type: "prod" },
  { id: 6, projectId: 3, name: "Production", type: "prod" },
];

// ---------- serveurs ----------
// nom, env, fournisseur, région, vCPU, RAM Go, stockage Go, statut, cpu %, ram %, apps, apps en marche, disponibilité %
const BRUT = [
  ["web-prod-01", "prod", "OVH", "eu-west-gra", 4, 8, 80, "running", 42, 58, 3, 3, 99.98],
  ["web-prod-02", "prod", "OVH", "eu-west-gra", 4, 8, 80, "running", 47, 61, 3, 3, 99.97],
  ["api-prod-01", "prod", "AWS", "eu-west-3", 4, 16, 100, "running", 71, 66, 4, 4, 99.95],
  ["api-prod-02", "prod", "AWS", "eu-west-3", 4, 16, 100, "running", 64, 59, 4, 4, 99.93],
  ["db-prod-01", "prod", "AWS", "eu-central-1", 8, 32, 500, "running", 93, 84, 2, 2, 99.71],
  ["cache-prod-01", "prod", "Scaleway", "fr-par-1", 2, 4, 40, "running", 28, 45, 1, 1, 99.99],
  ["web-staging-01", "staging", "OVH", "eu-west-gra", 2, 4, 40, "running", 18, 37, 3, 3, 99.4],
  ["api-staging-01", "staging", "AWS", "eu-west-3", 2, 8, 60, "maintenance", 12, 30, 3, 2, 98.2],
  ["db-staging-01", "staging", "Scaleway", "fr-par-1", 2, 8, 100, "running", 33, 52, 2, 2, 99.6],
  ["web-dev-01", "dev", "Hetzner", "fsn1", 2, 4, 40, "running", 22, 41, 2, 2, 97.8],
  ["worker-dev-02", "dev", "Hetzner", "fsn1", 2, 4, 40, "stopped", 0, 0, 2, 0, 92.4],
  ["api-dev-01", "dev", "Hetzner", "fsn1", 2, 4, 40, "error", 0, 0, 3, 1, 95.1],
];

const serveurs = BRUT.map((l, i) => ({
  id: i + 1,
  name: l[0],
  environment: l[1],
  provider: l[2],
  region: l[3],
  cpu: l[4],
  ram: l[5],
  storage: l[6],
  ip: `203.0.113.${10 + i}`,
  status: l[7],
  uptime: l[12],
  projectId: i < 9 ? 1 : 2,
  lastMetric: { cpuUsage: l[8], ramUsage: l[9], isUp: l[7] !== "stopped" && l[7] !== "error", timestamp: new Date().toISOString() },
}));

// ---------- applications (générées d'après les serveurs ci-dessus) ----------
const MODELES = {
  web: ["nginx", "next-frontend", "cdn-cache"],
  api: ["nestjs-api", "auth-service", "metrics-worker", "cron-jobs"],
  db: ["postgres", "pgbouncer"],
  cache: ["redis"],
  worker: ["queue-worker", "scheduler"],
};
const applications = [];
BRUT.forEach((ligne, i) => {
  const serveur = serveurs[i];
  const modele = MODELES[ligne[0].split("-")[0]] ?? ["service"];
  const total = ligne[10];
  const enMarche = ligne[11];
  const autre = ligne[7] === "stopped" ? "stopped" : ligne[7] === "error" ? "failed" : "deploying";
  const env =
    environnements.find((e) => e.projectId === serveur.projectId && e.type === serveur.environment) ??
    environnements.find((e) => e.projectId === serveur.projectId);
  for (let k = 0; k < total; k++) {
    applications.push({
      id: applications.length + 1,
      name: modele[k] ?? `service-${k + 1}`,
      version: `${1 + (i % 3)}.${(i + k) % 8}.${(i * 3 + k) % 10}`,
      status: k < enMarche ? "running" : autre,
      serverId: serveur.id,
      environmentId: env.id,
    });
  }
});

// ---------- seuils d'alerte et alertes ----------
const seuils = [
  { id: 1, metricType: "cpu", threshold: 90, severity: "critical", serverId: null },
  { id: 2, metricType: "cpu", threshold: 70, severity: "warning", serverId: null },
  { id: 3, metricType: "ram", threshold: 80, severity: "warning", serverId: 5 },
  { id: 4, metricType: "ram", threshold: 95, severity: "critical", serverId: null },
];

const alertes = [
  { id: 1, severity: "critical", status: "active", message: "CPU au-dessus de 90 % depuis 5 minutes", createdAt: minutesAvant(2), serverId: 5 },
  { id: 2, severity: "warning", status: "active", message: "Mémoire au-dessus de 80 %", createdAt: minutesAvant(14), serverId: 5 },
  { id: 3, severity: "warning", status: "acknowledged", message: "CPU au-dessus de 70 %", createdAt: minutesAvant(47), serverId: 3 },
  { id: 4, severity: "critical", status: "active", message: "Serveur ne répond plus", createdAt: minutesAvant(95), serverId: 12 },
  { id: 5, severity: "info", status: "resolved", message: "Fenêtre de maintenance démarrée", createdAt: minutesAvant(180), serverId: 8 },
  { id: 6, severity: "warning", status: "resolved", message: "CPU au-dessus de 70 %", createdAt: minutesAvant(560), serverId: 2 },
];

// ---------- présentation (forme exacte des réponses) ----------
const refServeur = (id) => {
  const s = serveurs.find((x) => x.id === id);
  return s ? { id: s.id, name: s.name, environment: s.environment } : null;
};
const presenterServeur = (s) => {
  const apps = applications.filter((a) => a.serverId === s.id);
  const projet = projets.find((p) => p.id === s.projectId);
  const { projectId, ...reste } = s;
  return {
    ...reste,
    project: projet ? { id: projet.id, name: projet.name } : null,
    apps: { total: apps.length, running: apps.filter((a) => a.status === "running").length },
  };
};
const presenterEnv = (e) => ({ id: e.id, name: e.name, type: e.type });
const presenterProjet = (p) => {
  const equipe = equipes.find((e) => e.id === p.teamId);
  return {
    id: p.id,
    name: p.name,
    description: p.description,
    createdAt: p.createdAt,
    team: equipe ? { id: equipe.id, name: equipe.name } : null,
    environments: environnements.filter((e) => e.projectId === p.id).map(presenterEnv),
    serversCount: serveurs.filter((s) => s.projectId === p.id).length,
  };
};
const presenterEquipe = (e) => ({
  id: e.id,
  name: e.name,
  members: e.membres
    .map((id) => utilisateurs.find((u) => u.id === id))
    .filter(Boolean)
    .map(({ id, fullName, email, role }) => ({ id, fullName, email, role })),
});
const presenterApplication = (a) => ({
  id: a.id,
  name: a.name,
  version: a.version,
  status: a.status,
  server: refServeur(a.serverId),
  environment: presenterEnv(environnements.find((e) => e.id === a.environmentId) ?? { id: 0, name: "—", type: "dev" }),
});
const presenterSeuil = (s) => {
  const ref = s.serverId ? refServeur(s.serverId) : null;
  return { id: s.id, metricType: s.metricType, threshold: s.threshold, severity: s.severity, server: ref ? { id: ref.id, name: ref.name } : null };
};
const presenterAlerte = (a) => ({ id: a.id, severity: a.severity, status: a.status, message: a.message, createdAt: a.createdAt, server: refServeur(a.serverId) });

// ---------- mesures simulées ----------
const PLAGES = { "1h": [60, 1], "6h": [72, 5], "24h": [96, 15] };

function aleatoire(graine) {
  let etat = graine >>> 0;
  return () => {
    etat = (etat + 0x6d2b79f5) | 0;
    let t = Math.imul(etat ^ (etat >>> 15), 1 | etat);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const hash = (texte) => [...texte].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) >>> 0;
const borne = (v) => Math.round(Math.min(Math.max(v, 0), 100) * 10) / 10;

function serie(cle, baseCpu, baseRam, plage, pic = 0) {
  const [points, pas] = PLAGES[plage] ?? PLAGES["1h"];
  const hasard = aleatoire(hash(`${cle}:${plage}`));
  const maintenant = Date.now();
  return Array.from({ length: points }, (_, i) => {
    const restant = points - 1 - i;
    const montee = pic && restant < 6 ? (6 - restant) * pic : 0;
    return {
      id: i + 1,
      cpuUsage: borne(baseCpu + Math.sin((i / points) * Math.PI * 3) * 9 + (hasard() - 0.5) * 8 + montee),
      ramUsage: borne(baseRam + Math.sin((i / points) * Math.PI * 1.5 + 1) * 5 + (hasard() - 0.5) * 3),
      isUp: true,
      timestamp: new Date(maintenant - restant * pas * 60000).toISOString(),
    };
  });
}
const BASES = { all: [46, 56, 4], prod: [58, 64, 6], staging: [34, 48, 0], dev: [22, 40, 0] };

// ---------- validation ----------
const ENVS = ["dev", "staging", "prod"];
const STATUTS_SERVEUR = ["running", "stopped", "maintenance", "error"];
const STATUTS_APP = ["running", "stopped", "deploying", "failed"];
const GRAVITES = ["info", "warning", "critical"];
const entier = (v) => Number.isInteger(v) && v > 0;
const ipValide = (v) => typeof v === "string" && /^(\d{1,3}\.){3}\d{1,3}$/.test(v) && v.split(".").every((n) => Number(n) <= 255);

function problemesServeur(c, creation) {
  const p = [];
  const requis = (cle) => creation || c[cle] !== undefined;
  if (requis("name") && !(typeof c.name === "string" && c.name.trim().length >= 2)) p.push("name must be longer than or equal to 2 characters");
  if (requis("provider") && !(typeof c.provider === "string" && c.provider.trim())) p.push("provider should not be empty");
  if (requis("region") && !(typeof c.region === "string" && c.region.trim())) p.push("region should not be empty");
  for (const cle of ["cpu", "ram", "storage"]) if (requis(cle) && !entier(c[cle])) p.push(`${cle} must be a positive integer`);
  if (requis("ip") && !ipValide(c.ip)) p.push("ip must be an IPv4 address");
  if (requis("status") && !STATUTS_SERVEUR.includes(c.status)) p.push(`status must be one of: ${STATUTS_SERVEUR.join(", ")}`);
  if (requis("environment") && !ENVS.includes(c.environment)) p.push(`environment must be one of: ${ENVS.join(", ")}`);
  if (c.projectId != null && !projets.some((x) => x.id === c.projectId)) p.push("projectId does not match any project");
  return p;
}

function problemesApplication(c, creation) {
  const p = [];
  const requis = (cle) => creation || c[cle] !== undefined;
  if (requis("name") && !(typeof c.name === "string" && c.name.trim().length >= 2)) p.push("name must be longer than or equal to 2 characters");
  if (requis("version") && !(typeof c.version === "string" && c.version.trim())) p.push("version should not be empty");
  if (requis("status") && !STATUTS_APP.includes(c.status)) p.push(`status must be one of: ${STATUTS_APP.join(", ")}`);
  if (requis("serverId") && !serveurs.some((s) => s.id === c.serverId)) p.push("serverId does not match any server");
  if (requis("environmentId") && !environnements.some((e) => e.id === c.environmentId)) p.push("environmentId does not match any environment");
  return p;
}

function problemesSeuil(c, creation) {
  const p = [];
  const requis = (cle) => creation || c[cle] !== undefined;
  if (requis("metricType") && !["cpu", "ram"].includes(c.metricType)) p.push("metricType must be cpu or ram");
  if (requis("threshold") && !(typeof c.threshold === "number" && c.threshold > 0 && c.threshold <= 100)) p.push("threshold must be a number between 1 and 100");
  if (requis("severity") && !GRAVITES.includes(c.severity)) p.push(`severity must be one of: ${GRAVITES.join(", ")}`);
  if (c.serverId != null && !serveurs.some((s) => s.id === c.serverId)) p.push("serverId does not match any server");
  return p;
}

// ---------- serveur HTTP ----------
function lireCorps(req) {
  return new Promise((resolve) => {
    let brut = "";
    req.on("data", (morceau) => (brut += morceau));
    req.on("end", () => {
      try {
        resolve(JSON.parse(brut || "{}"));
      } catch {
        resolve({});
      }
    });
  });
}

function repondre(res, statut, corps) {
  res.writeHead(statut, { "Content-Type": "application/json" });
  res.end(corps === undefined ? "" : JSON.stringify(corps));
}

const NOMS = { 400: "Bad Request", 401: "Unauthorized", 403: "Forbidden", 404: "Not Found", 409: "Conflict" };
const erreur = (res, statut, message) => repondre(res, statut, { statusCode: statut, message, error: NOMS[statut] });

createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const chemin = url.pathname;
  const route = `${req.method} ${chemin}`;
  const ecrit = ["POST", "PATCH", "PUT"].includes(req.method);

  // --- authentification (publique) ---
  if (route === "POST /auth/signup") {
    const { email, fullName, password } = await lireCorps(req);
    const problemes = [];
    if (!fullName || fullName.length < 2) problemes.push("fullName must be longer than or equal to 2 characters");
    if (!email || !email.includes("@")) problemes.push("email must be an email");
    if (!password || password.length < 8) problemes.push("password must be longer than or equal to 8 characters");
    if (problemes.length) return erreur(res, 400, problemes);
    if (utilisateurs.some((u) => u.email === email)) return erreur(res, 409, "Cette adresse e-mail est déjà utilisée.");
    const u = { id: prochainId(utilisateurs), email, password, fullName, role: "VIEWER", createdAt: new Date().toISOString() };
    utilisateurs.push(u);
    return repondre(res, 201, publique(u));
  }

  if (route === "POST /auth/signin") {
    const { email, password } = await lireCorps(req);
    const u = utilisateurs.find((x) => x.email === email && x.password === password);
    if (!u) return erreur(res, 401, "E-mail ou mot de passe incorrect.");
    return repondre(res, 200, { access_token: signer(u) });
  }

  // --- tout le reste exige un jeton ---
  const moi = utilisateurDepuis(req);
  if (!moi) return erreur(res, 401, "Unauthorized");
  const admin = moi.role === "ADMIN";
  const ecriture = admin || moi.role === "DEVOPS";
  const corps = ecrit ? await lireCorps(req) : {};
  const refuser = (message) => erreur(res, 403, message);
  const introuvable = (nom) => erreur(res, 404, `${nom} introuvable.`);
  let m;

  // ===== profil =====
  if (route === "PATCH /users/me") {
    const problemes = [];
    if (corps.fullName !== undefined && String(corps.fullName).trim().length < 2) problemes.push("fullName must be longer than or equal to 2 characters");
    if (corps.password !== undefined && String(corps.password).length < 8) problemes.push("password must be longer than or equal to 8 characters");
    if (problemes.length) return erreur(res, 400, problemes);
    if (corps.fullName !== undefined) moi.fullName = String(corps.fullName).trim();
    if (corps.password !== undefined) moi.password = String(corps.password);
    return repondre(res, 200, publique(moi));
  }

  // ===== utilisateurs (admin) =====
  if (route === "GET /users") {
    if (!admin) return refuser("Réservé aux administrateurs.");
    return repondre(res, 200, utilisateurs.map(publique));
  }
  if ((m = chemin.match(/^\/users\/(\d+)(\/role)?$/))) {
    if (!admin) return refuser("Réservé aux administrateurs.");
    const cible = utilisateurs.find((u) => u.id === Number(m[1]));
    if (!cible) return introuvable("Utilisateur");
    if (req.method === "PATCH" && m[2]) {
      if (cible.id === moi.id) return erreur(res, 400, "Vous ne pouvez pas modifier votre propre rôle.");
      if (!ROLES.includes(corps.role)) return erreur(res, 400, [`role must be one of: ${ROLES.join(", ")}`]);
      cible.role = corps.role;
      return repondre(res, 200, publique(cible));
    }
    if (req.method === "DELETE" && !m[2]) {
      if (cible.id === moi.id) return erreur(res, 400, "Vous ne pouvez pas supprimer votre propre compte.");
      utilisateurs.splice(utilisateurs.indexOf(cible), 1);
      equipes.forEach((e) => (e.membres = e.membres.filter((id) => id !== cible.id)));
      return repondre(res, 204);
    }
  }

  // ===== serveurs =====
  if (route === "GET /servers") return repondre(res, 200, serveurs.map(presenterServeur));

  if (route === "POST /servers") {
    if (!ecriture) return refuser("Votre rôle ne permet pas de créer un serveur.");
    const problemes = problemesServeur(corps, true);
    if (problemes.length) return erreur(res, 400, problemes);
    if (serveurs.some((s) => s.name === corps.name.trim())) return erreur(res, 409, "Un serveur porte déjà ce nom.");
    const s = {
      id: prochainId(serveurs),
      name: corps.name.trim(),
      provider: corps.provider.trim(),
      region: corps.region.trim(),
      cpu: corps.cpu,
      ram: corps.ram,
      storage: corps.storage,
      ip: corps.ip,
      status: corps.status,
      environment: corps.environment,
      uptime: 100,
      projectId: corps.projectId ?? null,
      lastMetric: { cpuUsage: 0, ramUsage: 0, isUp: corps.status !== "stopped" && corps.status !== "error", timestamp: new Date().toISOString() },
    };
    serveurs.push(s);
    return repondre(res, 201, presenterServeur(s));
  }

  if ((m = chemin.match(/^\/servers\/(\d+)(\/metrics)?$/))) {
    const serveur = serveurs.find((s) => s.id === Number(m[1]));
    if (!serveur) return introuvable("Serveur");
    if (req.method === "GET" && !m[2]) return repondre(res, 200, presenterServeur(serveur));
    if (req.method === "GET" && m[2]) {
      const plage = url.searchParams.get("range") ?? "1h";
      if (!serveur.lastMetric.isUp) return repondre(res, 200, serie(serveur.name, 0, 0, plage).map((p) => ({ ...p, cpuUsage: 0, ramUsage: 0, isUp: false })));
      return repondre(res, 200, serie(serveur.name, serveur.lastMetric.cpuUsage, serveur.lastMetric.ramUsage, plage));
    }
    if (req.method === "PATCH" && !m[2]) {
      if (!ecriture) return refuser("Votre rôle ne permet pas de modifier un serveur.");
      const problemes = problemesServeur(corps, false);
      if (problemes.length) return erreur(res, 400, problemes);
      for (const cle of ["name", "provider", "region", "cpu", "ram", "storage", "ip", "status", "environment", "projectId"]) {
        if (corps[cle] !== undefined) serveur[cle] = typeof corps[cle] === "string" ? corps[cle].trim() : corps[cle];
      }
      serveur.lastMetric.isUp = serveur.status !== "stopped" && serveur.status !== "error";
      return repondre(res, 200, presenterServeur(serveur));
    }
    if (req.method === "DELETE" && !m[2]) {
      if (!ecriture) return refuser("Votre rôle ne permet pas de supprimer un serveur.");
      serveurs.splice(serveurs.indexOf(serveur), 1);
      for (const liste of [applications, alertes, seuils]) {
        for (let i = liste.length - 1; i >= 0; i--) if (liste[i].serverId === serveur.id) liste.splice(i, 1);
      }
      return repondre(res, 204);
    }
  }

  if (route === "GET /metrics/average") {
    const environnement = url.searchParams.get("environment") || "all";
    const [cpu, ram, pic] = BASES[environnement] ?? BASES.all;
    return repondre(res, 200, serie(environnement, cpu, ram, url.searchParams.get("range") ?? "1h", pic));
  }

  // ===== applications =====
  if (route === "GET /applications") return repondre(res, 200, applications.map(presenterApplication));

  if (route === "POST /applications") {
    if (!ecriture) return refuser("Votre rôle ne permet pas de créer une application.");
    const problemes = problemesApplication(corps, true);
    if (problemes.length) return erreur(res, 400, problemes);
    const a = { id: prochainId(applications), name: corps.name.trim(), version: corps.version.trim(), status: corps.status, serverId: corps.serverId, environmentId: corps.environmentId };
    applications.push(a);
    return repondre(res, 201, presenterApplication(a));
  }

  if ((m = chemin.match(/^\/applications\/(\d+)$/))) {
    const app = applications.find((a) => a.id === Number(m[1]));
    if (!app) return introuvable("Application");
    if (req.method === "GET") return repondre(res, 200, presenterApplication(app));
    if (!ecriture) return refuser("Votre rôle ne permet pas de modifier une application.");
    if (req.method === "PATCH") {
      const problemes = problemesApplication(corps, false);
      if (problemes.length) return erreur(res, 400, problemes);
      for (const cle of ["name", "version", "status", "serverId", "environmentId"]) if (corps[cle] !== undefined) app[cle] = typeof corps[cle] === "string" ? corps[cle].trim() : corps[cle];
      return repondre(res, 200, presenterApplication(app));
    }
    if (req.method === "DELETE") {
      applications.splice(applications.indexOf(app), 1);
      return repondre(res, 204);
    }
  }

  // ===== équipes =====
  if (route === "GET /teams") return repondre(res, 200, equipes.map(presenterEquipe));

  if (route === "POST /teams") {
    if (!admin) return refuser("Réservé aux administrateurs.");
    if (typeof corps.name !== "string" || corps.name.trim().length < 2) return erreur(res, 400, ["name must be longer than or equal to 2 characters"]);
    if (equipes.some((e) => e.name.toLowerCase() === corps.name.trim().toLowerCase())) return erreur(res, 409, "Une équipe porte déjà ce nom.");
    const e = { id: prochainId(equipes), name: corps.name.trim(), membres: [] };
    equipes.push(e);
    return repondre(res, 201, presenterEquipe(e));
  }

  if ((m = chemin.match(/^\/teams\/(\d+)(?:\/members(?:\/(\d+))?)?$/))) {
    if (!admin) return refuser("Réservé aux administrateurs.");
    const equipe = equipes.find((e) => e.id === Number(m[1]));
    if (!equipe) return introuvable("Équipe");
    const sousRouteMembres = chemin.includes("/members");
    if (req.method === "DELETE" && !sousRouteMembres) {
      equipes.splice(equipes.indexOf(equipe), 1);
      projets.forEach((p) => p.teamId === equipe.id && (p.teamId = null));
      return repondre(res, 204);
    }
    if (req.method === "POST" && sousRouteMembres && !m[2]) {
      if (!utilisateurs.some((u) => u.id === corps.userId)) return erreur(res, 400, ["userId does not match any user"]);
      if (equipe.membres.includes(corps.userId)) return erreur(res, 409, "Cet utilisateur est déjà membre de l'équipe.");
      equipe.membres.push(corps.userId);
      return repondre(res, 200, presenterEquipe(equipe));
    }
    if (req.method === "DELETE" && sousRouteMembres && m[2]) {
      equipe.membres = equipe.membres.filter((id) => id !== Number(m[2]));
      return repondre(res, 200, presenterEquipe(equipe));
    }
  }

  // ===== projets et environnements =====
  if (route === "GET /projects") return repondre(res, 200, projets.map(presenterProjet));

  if (route === "POST /projects") {
    if (!admin) return refuser("Réservé aux administrateurs.");
    if (typeof corps.name !== "string" || corps.name.trim().length < 2) return erreur(res, 400, ["name must be longer than or equal to 2 characters"]);
    if (corps.teamId != null && !equipes.some((e) => e.id === corps.teamId)) return erreur(res, 400, ["teamId does not match any team"]);
    const p = { id: prochainId(projets), name: corps.name.trim(), description: String(corps.description ?? "").trim(), createdAt: new Date().toISOString(), teamId: corps.teamId ?? null };
    projets.push(p);
    return repondre(res, 201, presenterProjet(p));
  }

  if ((m = chemin.match(/^\/projects\/(\d+)(\/environments)?$/))) {
    const projet = projets.find((p) => p.id === Number(m[1]));
    if (!projet) return introuvable("Projet");
    if (req.method === "GET" && !m[2]) return repondre(res, 200, presenterProjet(projet));
    if (!admin) return refuser("Réservé aux administrateurs.");
    if (req.method === "PATCH" && !m[2]) {
      if (corps.name !== undefined && String(corps.name).trim().length < 2) return erreur(res, 400, ["name must be longer than or equal to 2 characters"]);
      if (corps.teamId != null && !equipes.some((e) => e.id === corps.teamId)) return erreur(res, 400, ["teamId does not match any team"]);
      if (corps.name !== undefined) projet.name = String(corps.name).trim();
      if (corps.description !== undefined) projet.description = String(corps.description).trim();
      if (corps.teamId !== undefined) projet.teamId = corps.teamId;
      return repondre(res, 200, presenterProjet(projet));
    }
    if (req.method === "DELETE" && !m[2]) {
      if (serveurs.some((s) => s.projectId === projet.id)) return erreur(res, 409, "Ce projet contient encore des serveurs : déplacez-les ou supprimez-les d'abord.");
      projets.splice(projets.indexOf(projet), 1);
      for (let i = environnements.length - 1; i >= 0; i--) if (environnements[i].projectId === projet.id) environnements.splice(i, 1);
      return repondre(res, 204);
    }
    if (req.method === "POST" && m[2]) {
      if (typeof corps.name !== "string" || corps.name.trim().length < 2) return erreur(res, 400, ["name must be longer than or equal to 2 characters"]);
      if (!ENVS.includes(corps.type)) return erreur(res, 400, [`type must be one of: ${ENVS.join(", ")}`]);
      if (environnements.some((e) => e.projectId === projet.id && e.name.toLowerCase() === corps.name.trim().toLowerCase())) return erreur(res, 409, "Ce projet a déjà un environnement de ce nom.");
      const e = { id: prochainId(environnements), projectId: projet.id, name: corps.name.trim(), type: corps.type };
      environnements.push(e);
      return repondre(res, 201, presenterEnv(e));
    }
  }

  if ((m = chemin.match(/^\/environments\/(\d+)$/)) && req.method === "DELETE") {
    if (!admin) return refuser("Réservé aux administrateurs.");
    const env = environnements.find((e) => e.id === Number(m[1]));
    if (!env) return introuvable("Environnement");
    if (applications.some((a) => a.environmentId === env.id)) return erreur(res, 409, "Des applications utilisent encore cet environnement.");
    environnements.splice(environnements.indexOf(env), 1);
    return repondre(res, 204);
  }

  // ===== seuils d'alerte =====
  if (chemin === "/alert-rules" || /^\/alert-rules\/\d+$/.test(chemin)) {
    if (!ecriture) return refuser("Votre rôle ne permet pas de gérer les seuils d'alerte.");
    if (route === "GET /alert-rules") return repondre(res, 200, seuils.map(presenterSeuil));
    if (route === "POST /alert-rules") {
      const problemes = problemesSeuil(corps, true);
      if (problemes.length) return erreur(res, 400, problemes);
      const s = { id: prochainId(seuils), metricType: corps.metricType, threshold: corps.threshold, severity: corps.severity, serverId: corps.serverId ?? null };
      seuils.push(s);
      return repondre(res, 201, presenterSeuil(s));
    }
    m = chemin.match(/^\/alert-rules\/(\d+)$/);
    const seuil = m && seuils.find((s) => s.id === Number(m[1]));
    if (m && !seuil) return introuvable("Seuil");
    if (seuil && req.method === "GET") return repondre(res, 200, presenterSeuil(seuil));
    if (seuil && req.method === "PATCH") {
      const problemes = problemesSeuil(corps, false);
      if (problemes.length) return erreur(res, 400, problemes);
      for (const cle of ["metricType", "threshold", "severity"]) if (corps[cle] !== undefined) seuil[cle] = corps[cle];
      if (corps.serverId !== undefined) seuil.serverId = corps.serverId;
      return repondre(res, 200, presenterSeuil(seuil));
    }
    if (seuil && req.method === "DELETE") {
      seuils.splice(seuils.indexOf(seuil), 1);
      return repondre(res, 204);
    }
  }

  // ===== alertes =====
  if (route === "GET /alerts") return repondre(res, 200, alertes.map(presenterAlerte));

  if ((m = chemin.match(/^\/alerts\/(\d+)\/(acknowledge|resolve)$/)) && req.method === "PATCH") {
    if (!ecriture) return refuser("Votre rôle ne permet pas de traiter une alerte.");
    const alerte = alertes.find((a) => a.id === Number(m[1]));
    if (!alerte) return introuvable("Alerte");
    if (m[2] === "acknowledge") {
      if (alerte.status !== "active") return erreur(res, 409, "Cette alerte n'est plus active.");
      alerte.status = "acknowledged";
    } else {
      if (alerte.status === "resolved") return erreur(res, 409, "Cette alerte est déjà résolue.");
      alerte.status = "resolved";
    }
    return repondre(res, 200, presenterAlerte(alerte));
  }

  erreur(res, 404, `Cannot ${req.method} ${chemin}`);
}).listen(PORT, () => {
  console.log(`API factice sur http://localhost:${PORT}`);
  console.log("  admin@cloudops.dev  / Admin123!");
  console.log("  devops@cloudops.dev / Devops123!");
  console.log("  viewer@cloudops.dev / Viewer123!");
});
