# Plan de travail par séances : CloudOps Manager (frontend)

Même progression que le cours : une notion nouvelle par séance, un livrable visible, un commit et un tag à la fin
(`seance-1` ... `seance-6`). Les séances 1 à 5 sont déjà écrites dans ce dossier ; la séance 6 reste à faire.

| Séance | Thème | Notions Next / React | Livrable |
|---|---|---|---|
| 1 | Mise en place | App Router, `layout`, groupes de routes, Server vs Client Components | Console (barre latérale + barre du haut) + écran de connexion statiques |
| 2 | API et inscription | Variables d'env, `fetch` serveur, Server Actions, `useActionState` | Inscription fonctionnelle |
| 3 | Session | JWT (`jose`), cookie `httpOnly`, `proxy.js`, layout `async` | Connexion / déconnexion / routes protégées |
| 4 | Serveurs | `searchParams`, formulaire GET, `loading`, `error`, `[serveurId]`, `notFound` | Catalogue filtrable + détail avec graphique |
| 5 | Alertes et tableau de bord | Actions sans état, `revalidatePath`, `Promise.all`, garde par rôle | Alertes à traiter + tableau de bord + badge d'alertes |
| 6 | CRUD | Formulaire partagé création / modification, re-saisie après erreur | Serveurs, applications, projets, seuils, utilisateurs |

## Séance 1 : mise en place

Création du projet : `npx create-next-app@latest frontend` (TypeScript : **No**, ESLint : Yes, Tailwind : No, `src/` : No,
App Router : Yes, alias `@/*` : Yes), puis `npm install bootstrap jose lucide-react`.

Notions : un dossier = une route ; deux layouts différents grâce aux groupes de routes `(auth)` et `(console)` ; Server Components par défaut,
`"use client"` seulement pour l'état (ici le tiroir de navigation sur mobile).

Fichiers : `app/layout.js` (polices, Bootstrap), `app/globals.css`, `app/(console)/layout.js`, `components/Coque.js`, `BarreLaterale.js`, `BarreHaute.js`,
`lib/navigation.js`, `app/(auth)/layout.js`, `components/FlottePreview.js`, `app/(console)/page.js` (tableau de bord **statique** : valeurs écrites en dur, aucun appel API).

Point d'étape : la console s'affiche avec sa barre latérale et sa barre du haut ; sur mobile le bouton menu ouvre la barre latérale ; les liens mènent vers des pages « arrive en séance N ».

## Séance 2 : API et inscription

Fichiers : `.env.local`, `lib/api.js` (`appel`, `ApiError`, `apiAuth`), `actions/auth.js` (`inscription`), `components/FormulaireAuth.js`, `app/inscription/page.js`.

Piège à montrer : `redirect()` dans le `try` est attrapé par le `catch` et la redirection n'a jamais lieu.

Point d'étape : un compte se crée puis la page redirige vers `/login` ; un e-mail déjà pris affiche le message de l'API ; avec `API_URL` fausse, le message « L'API est injoignable » apparaît.

## Séance 3 : session, connexion, routes protégées

Fichiers : `lib/jwt.js`, `lib/auth.js`, `lib/roles.js`, `connexion` et `deconnexion` dans `actions/auth.js`, `app/(auth)/login/page.js`, `app/(console)/layout.js` (lit la session), `components/MenuUtilisateur.js`, `proxy.js`.

Point d'étape : le nom et le rôle s'affichent dans la barre du haut ; le cookie `mySession` est visible dans les DevTools mais illisible en JavaScript ; déconnecté, `/serveurs/3` redirige vers `/login?suite=%2Fserveurs%2F3` puis revient sur `/serveurs/3` après connexion ; un Lecteur qui tape `/utilisateurs` revient sur `/`.

## Séance 4 : catalogue des serveurs

Fichiers : `apiServeurs` dans `lib/api.js`, `components/BadgeStatut.js`, `components/BarreUsage.js`, `app/(console)/serveurs/page.js`, `loading.js`, `error.js`,
`app/(console)/serveurs/[serveurId]/page.js`, `not-found.js`, `components/GraphiqueMetriques.js`.

Démo : ajouter temporairement `await new Promise((r) => setTimeout(r, 1500))` au début de `appel()` pour voir le spinner, puis le retirer.

Point d'étape : `/serveurs?env=prod&statut=running&tri=cpu` filtre et trie, les champs gardent leurs valeurs ; la fiche d'un serveur affiche le graphique ; `/serveurs/999999` affiche « Serveur introuvable ».

## Séance 5 : alertes, tableau de bord, monitoring

Fichiers : `apiAlertes` et `apiMetriques`, `actions/alertes.js`, `actions/serveurs.js` (`supprimerServeur`), `app/(console)/alertes/page.js`, `error.js`, `app/(console)/page.js`,
`app/(console)/monitoring/page.js`, `components/CarteStat.js`, `BarreRepartition.js`, `RafraichissementAuto.js`, badge d'alertes dans `app/(console)/layout.js` et `BarreLaterale.js`.

Exercice rapide : mesurer la différence de temps entre trois `await` successifs et `Promise.all` dans le tableau de bord.

Point d'étape : « Acquitter » puis « Résoudre » changent le statut et le badge de la barre latérale suit ; un Lecteur ne voit pas les boutons et, même en forçant l'appel, l'API répond 403 ; le tableau de bord se met à jour seul toutes les 15 secondes.

## Séance 6 : CRUD et recette

Notions : formulaire partagé création / modification, re-saisie conservée après une erreur, action sans état qui échoue (message dans l'URL),
confirmation avant suppression.

Fichiers (même schéma pour chaque module) :

| Module | Action | Formulaire | Pages |
|---|---|---|---|
| Serveurs | `actions/serveurs` (`enregistrerServeur`) | `FormulaireServeur` | `serveurs/ajout`, `serveurs/[serveurId]/modifier` |
| Applications | `actions/applications` | `FormulaireApplication` | `applications` (liste), `ajout`, `[applicationId]/modifier` |
| Projets | `actions/projets` (projet + environnements) | `FormulaireProjet`, `FormulaireEnvironnement` | `projets`, `ajout`, `[projetId]`, `[projetId]/modifier` |
| Équipes | `actions/equipes` | `FormulaireEquipe` | `equipes` |
| Seuils d'alerte | `actions/seuils` | `FormulaireSeuil` | `seuils`, `ajout`, `[seuilId]/modifier` |
| Utilisateurs | `actions/utilisateurs` | (formulaires en ligne) | `utilisateurs` |
| Profil | `actions/profil` | `FormulaireProfil` | `profil` |

Composants partagés : `Champ` (libellé + champ), `BoutonConfirmer` (Client Component avec `confirm()`), `BandeauErreur`.

Points d'étape :

- Un Lecteur ne voit aucun bouton d'écriture ; même en forçant l'adresse (`/serveurs/ajout`), il est renvoyé vers `/`.
- Créer un serveur avec un champ invalide (IP `abc`) : le message s'affiche et **la saisie reste**.
- Supprimer un projet qui contient des serveurs : message « Ce projet contient encore des serveurs » en haut de la fiche.
- Un admin ne peut ni changer son propre rôle ni supprimer son propre compte (message de l'API).
- Modifier son nom dans le profil : le nom change aussitôt dans la barre du haut.

Recette finale :

- Visiteur : toutes les routes redirigent vers `/login?suite=…` ; inscription, connexion, retour sur la page demandée.
- Lecteur : consulte tout, ne voit aucun bouton d'écriture ; `/seuils` et `/utilisateurs` le renvoient vers `/`.
- DevOps : crée, modifie, supprime serveurs et applications, règle les seuils, traite les alertes ; n'accède ni aux projets en écriture ni aux utilisateurs.
- Admin : tout, plus projets, environnements, équipes, utilisateurs et rôles.
- API coupée (`API_URL` fausse) : messages d'indisponibilité et barre latérale toujours affichée.
- `npm run build` sans erreur ; commit + tag `seance-6`.

Bonus : message de succès après chaque ajout, recherche par nom dans les projets, pagination des listes.
