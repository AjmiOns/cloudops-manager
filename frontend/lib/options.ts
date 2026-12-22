// Liste plate "Projet / Environnement" pour les listes déroulantes.
export function optionsEnvironnements(projets) {
    return projets.flatMap((p) => p.environments.map((e) => ({ id: e.id, libelle: `${p.name} / ${e.name}` })));
}
