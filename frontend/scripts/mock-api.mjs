// Faux back-end NestJS pour développer le frontend avant que l'API réelle existe.
// Aucune dépendance :  npm run mock-api   (à supprimer quand la vraie API tourne)
import { createServer } from "node:http";

const PORT = Number(process.env.PORT ?? 3001);

// ---------- utilisateurs ----------
const utilisateurs = [
  { id: 1, email: "admin@cloudops.dev", password: "Admin123!", fullName: "Admin Démo", role: "ADMIN" },
  { id: 2, email: "devops@cloudops.dev", password: "Devops123!", fullName: "DevOps Démo", role: "DEVOPS" },
  { id: 3, email: "viewer@cloudops.dev", password: "Viewer123!", fullName: "Lecteur Démo", role: "VIEWER" },
];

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

// ---------- serveurs ----------
const PROJETS = { prod: { id: 1, name: "Site e-commerce" }, staging: { id: 2, name: "Site e-commerce (préprod)" }, dev: { id: 3, name: "Application mobile" } };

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

const serveurs = BRUT.map(([name, environment, provider, region, cpu, ram, storage, status, cpuUsage, ramUsage, total, running, uptime], i) => ({
  id: i + 1,
  name,
  environment,
  provider,
  region,
  cpu,
  ram,
  storage,
  ip: `203.0.113.${10 + i}`,
  status,
  uptime,
  project: PROJETS[environment],
  apps: { total, running },
  lastMetric: { cpuUsage, ramUsage, isUp: status !== "stopped" && status !== "error", timestamp: new Date().toISOString() },
}));

const apresMinutes = (m) => new Date(Date.now() - m * 60000).toISOString();
const reference = (id) => {
  const s = serveurs.find((x) => x.id === id);
  return { id: s.id, name: s.name, environment: s.environment };
};
const alertes = [
  { id: 1, severity: "critical", status: "active", message: "CPU au-dessus de 90 % depuis 5 minutes", createdAt: apresMinutes(2), server: reference(5) },
  { id: 2, severity: "warning", status: "active", message: "Mémoire au-dessus de 80 %", createdAt: apresMinutes(14), server: reference(5) },
  { id: 3, severity: "warning", status: "acknowledged", message: "CPU au-dessus de 70 %", createdAt: apresMinutes(47), server: reference(3) },
  { id: 4, severity: "critical", status: "active", message: "Serveur ne répond plus", createdAt: apresMinutes(95), server: reference(12) },
  { id: 5, severity: "info", status: "resolved", message: "Fenêtre de maintenance démarrée", createdAt: apresMinutes(180), server: reference(8) },
  { id: 6, severity: "warning", status: "resolved", message: "CPU au-dessus de 70 %", createdAt: apresMinutes(560), server: reference(2) },
];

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

const erreur = (res, statut, message) =>
  repondre(res, statut, { statusCode: statut, message, error: { 400: "Bad Request", 401: "Unauthorized", 403: "Forbidden", 404: "Not Found", 409: "Conflict" }[statut] });

createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const route = `${req.method} ${url.pathname}`;

  // --- authentification (publique) ---
  if (route === "POST /auth/signup") {
    const { email, fullName, password } = await lireCorps(req);
    const problemes = [];
    if (!fullName || fullName.length < 2) problemes.push("fullName must be longer than or equal to 2 characters");
    if (!email || !email.includes("@")) problemes.push("email must be an email");
    if (!password || password.length < 8) problemes.push("password must be longer than or equal to 8 characters");
    if (problemes.length) return erreur(res, 400, problemes);
    if (utilisateurs.some((u) => u.email === email)) return erreur(res, 409, "Cette adresse e-mail est déjà utilisée.");
    const u = { id: utilisateurs.length + 1, email, password, fullName, role: "VIEWER" };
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
  const utilisateur = utilisateurDepuis(req);
  if (!utilisateur) return erreur(res, 401, "Unauthorized");
  const ecriture = ["ADMIN", "DEVOPS"].includes(utilisateur.role);

  if (route === "GET /servers") return repondre(res, 200, serveurs);

  let m = url.pathname.match(/^\/servers\/(\d+)(\/metrics)?$/);
  if (m) {
    const serveur = serveurs.find((s) => s.id === Number(m[1]));
    if (!serveur) return erreur(res, 404, "Serveur introuvable.");
    if (req.method === "GET" && !m[2]) return repondre(res, 200, serveur);
    if (req.method === "GET" && m[2]) {
      const plage = url.searchParams.get("range") ?? "1h";
      if (!serveur.lastMetric.isUp) return repondre(res, 200, serie(serveur.name, 0, 0, plage).map((p) => ({ ...p, cpuUsage: 0, ramUsage: 0, isUp: false })));
      return repondre(res, 200, serie(serveur.name, serveur.lastMetric.cpuUsage, serveur.lastMetric.ramUsage, plage));
    }
    if (req.method === "DELETE" && !m[2]) {
      if (!ecriture) return erreur(res, 403, "Votre rôle ne permet pas de supprimer un serveur.");
      serveurs.splice(serveurs.indexOf(serveur), 1);
      return repondre(res, 204);
    }
  }

  if (route === "GET /metrics/average") {
    const environnement = url.searchParams.get("environment") || "all";
    const [cpu, ram, pic] = BASES[environnement] ?? BASES.all;
    return repondre(res, 200, serie(environnement, cpu, ram, url.searchParams.get("range") ?? "1h", pic));
  }

  if (route === "GET /alerts") return repondre(res, 200, alertes);

  m = url.pathname.match(/^\/alerts\/(\d+)\/(acknowledge|resolve)$/);
  if (m && req.method === "PATCH") {
    if (!ecriture) return erreur(res, 403, "Votre rôle ne permet pas de traiter une alerte.");
    const alerte = alertes.find((a) => a.id === Number(m[1]));
    if (!alerte) return erreur(res, 404, "Alerte introuvable.");
    if (m[2] === "acknowledge") {
      if (alerte.status !== "active") return erreur(res, 409, "Cette alerte n'est plus active.");
      alerte.status = "acknowledged";
    } else {
      if (alerte.status === "resolved") return erreur(res, 409, "Cette alerte est déjà résolue.");
      alerte.status = "resolved";
    }
    return repondre(res, 200, alerte);
  }

  erreur(res, 404, `Cannot ${req.method} ${url.pathname}`);
}).listen(PORT, () => {
  console.log(`API factice sur http://localhost:${PORT}`);
  console.log("  admin@cloudops.dev  / Admin123!");
  console.log("  devops@cloudops.dev / Devops123!");
  console.log("  viewer@cloudops.dev / Viewer123!");
});
