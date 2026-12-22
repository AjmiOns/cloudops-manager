// Données de démonstration, créées via l'API (à lancer dans le conteneur backend).
const API = 'http://localhost:3001';
const { EMAIL, PASSWORD, DEMO_PASSWORD } = process.env;
let token;

async function api(path, method = 'GET', body) {
  const res = await fetch(API + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${method} ${path} : ${res.status} ${text}`);
  return text ? JSON.parse(text) : null;
}

token = (await api('/auth/signin', 'POST', { email: (EMAIL ?? '').trim().toLowerCase(), password: PASSWORD })).access_token;

if ((await api('/projects')).some((p) => p.name === 'Site e-commerce')) {
  console.log('Les données de démonstration existent déjà.');
  process.exit(0);
}

// Comptes de test DevOps et Lecteur
const users = await api('/users');
const ids = {};
for (const [role, email, fullName] of [
  ['DEVOPS', 'devops@cloudops.com', 'Demo DevOps'],
  ['VIEWER', 'viewer@cloudops.com', 'Demo Lecteur'],
]) {
  let user = users.find((u) => u.email === email);
  if (!user) user = await api('/auth/signup', 'POST', { email, fullName, password: DEMO_PASSWORD });
  await api(`/users/${user.id}`, 'PATCH', { role });
  ids[role] = user.id;
}

const web = await api('/teams', 'POST', { name: 'Équipe Web', memberIds: [ids.DEVOPS, ids.VIEWER] });
const data = await api('/teams', 'POST', { name: 'Équipe Data', memberIds: [ids.DEVOPS] });

const projects = [
  ['Site e-commerce', 'Boutique en ligne et paiement', web.id],
  ['Plateforme analytique', 'Collecte et rapports de données', data.id],
];
const serverList = [
  // projet, type d'environnement, nom, fournisseur, région, cpu, ram, stockage, ip, statut, application, version
  [0, 'prod', 'web-prod-01', 'OVH', 'Gravelines', 4, 16, 160, '203.0.113.10', 'running', 'boutique-front', '2.3.0'],
  [0, 'staging', 'web-staging-01', 'OVH', 'Strasbourg', 2, 8, 80, '203.0.113.11', 'running', 'boutique-api', '2.4.0'],
  [0, 'dev', 'web-dev-01', 'Scaleway', 'Paris', 2, 4, 40, '203.0.113.12', 'stopped', 'boutique-api', '2.5.0'],
  [1, 'prod', 'data-prod-01', 'AWS', 'eu-west-3', 8, 32, 500, '198.51.100.20', 'running', 'rapports', '1.8.2'],
  [1, 'staging', 'data-staging-01', 'AWS', 'eu-west-3', 4, 16, 200, '198.51.100.21', 'maintenance', 'ingestion', '1.9.0'],
  [1, 'dev', 'data-dev-01', 'Azure', 'francecentral', 2, 8, 100, '198.51.100.22', 'error', 'ingestion', '2.0.0'],
];
const envNames = { dev: 'Développement', staging: 'Préproduction', prod: 'Production' };

const created = [];
const envs = [];
for (const [name, description, teamId] of projects) {
  const project = await api('/projects', 'POST', { name, description, teamId });
  created.push(project);
  const byType = {};
  for (const type of Object.keys(envNames)) {
    byType[type] = await api('/environments', 'POST', { name: envNames[type], type, projectId: project.id });
  }
  envs.push(byType);
}

for (const [p, type, name, provider, region, cpu, ram, storage, ip, status, app, version] of serverList) {
  const server = await api('/servers', 'POST', { name, provider, region, cpu, ram, storage, ip, status, projectId: created[p].id });
  await api('/applications', 'POST', { name: app, version, status, environmentId: envs[p][type].id, serverId: server.id });
  if (status === 'running') {
    await api('/alert-rules', 'POST', { metricType: 'cpu', threshold: 85, severity: 'critical', serverId: server.id });
    await api('/alert-rules', 'POST', { metricType: 'ram', threshold: 80, severity: 'warning', serverId: server.id });
  }
}
console.log('Données créées : 2 équipes, 2 projets, 6 environnements, 6 serveurs, 6 applications, 6 seuils.');
