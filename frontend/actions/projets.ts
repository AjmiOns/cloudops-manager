"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ApiError, apiProjets } from "@/lib/api";
import { requireRole } from "@/lib/auth";
import { echecVers, texte, valeursDe } from "@/lib/formulaires";
import { ENVIRONNEMENTS } from "@/lib/types";
export async function enregistrerProjet(prevState, formData) {
    const session = await requireRole("admin");
    const id = texte(formData, "id");
    const valeurs = valeursDe(formData, ["name", "description", "teamId"]);
    if (valeurs.name.length < 2)
        return { erreur: "Le nom du projet est obligatoire (2 caractères minimum).", valeurs };
    if (!valeurs.description)
        return { erreur: "La description est obligatoire.", valeurs };
    const corps = {
        name: valeurs.name,
        description: valeurs.description,
        teamId: valeurs.teamId ? Number(valeurs.teamId) : null,
    };
    try {
        if (id)
            await apiProjets.modifier(id, corps, session.apiToken);
        else
            await apiProjets.creer(corps, session.apiToken);
    }
    catch (e) {
        if (e instanceof ApiError)
            return { erreur: e.message, valeurs };
        throw e;
    }
    revalidatePath("/", "layout");
    redirect("/projets");
}
// Suppression : l'API refuse (409) si le projet contient encore des serveurs. Le message revient dans l'URL.
export async function supprimerProjet(formData) {
    const session = await requireRole("admin");
    const id = texte(formData, "id");
    let erreur = null;
    try {
        await apiProjets.supprimer(id, session.apiToken);
    }
    catch (e) {
        if (!(e instanceof ApiError))
            throw e;
        erreur = e.message;
    }
    revalidatePath("/", "layout");
    if (erreur)
        echecVers(`/projets/${id}`, erreur);
    redirect("/projets");
}
export async function ajouterEnvironnement(prevState, formData) {
    const session = await requireRole("admin");
    const projetId = texte(formData, "projetId");
    const valeurs = valeursDe(formData, ["name", "type"]);
    if (valeurs.name.length < 2)
        return { erreur: "Le nom de l'environnement est obligatoire.", valeurs };
    if (!ENVIRONNEMENTS.some((e) => e === valeurs.type))
        return { erreur: "Choisis un type d'environnement.", valeurs };
    try {
        await apiProjets.ajouterEnvironnement(projetId, { name: valeurs.name, type: valeurs.type }, session.apiToken);
    }
    catch (e) {
        if (e instanceof ApiError)
            return { erreur: e.message, valeurs };
        throw e;
    }
    revalidatePath("/", "layout");
    return { ok: true };
}
export async function supprimerEnvironnement(formData) {
    const session = await requireRole("admin");
    const projetId = texte(formData, "projetId");
    let erreur = null;
    try {
        await apiProjets.supprimerEnvironnement(texte(formData, "id"), session.apiToken);
    }
    catch (e) {
        if (!(e instanceof ApiError))
            throw e;
        erreur = e.message;
    }
    revalidatePath("/", "layout");
    if (erreur)
        echecVers(`/projets/${projetId}`, erreur);
}

export async function modifierEnvironnement(formData: FormData) {
    const session = await requireRole("admin");
    const projetId = texte(formData, "projetId");
    const name = texte(formData, "name");
    const type = texte(formData, "type");
    let erreur = name.length < 2 || !ENVIRONNEMENTS.includes(type) ? "Nom ou type d'environnement invalide." : null;
    if (!erreur) {
        try {
            await apiProjets.modifierEnvironnement(texte(formData, "id"), { name, type }, session.apiToken);
        }
        catch (e) {
            if (!(e instanceof ApiError))
                throw e;
            erreur = e.message;
        }
    }
    revalidatePath("/", "layout");
    if (erreur)
        echecVers(`/projets/${projetId}`, erreur);
}
