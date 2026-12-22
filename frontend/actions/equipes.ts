"use server";
import { revalidatePath } from "next/cache";
import { ApiError, apiEquipes } from "@/lib/api";
import { requireRole } from "@/lib/auth";
import { echecVers, entierPositif, texte, valeursDe } from "@/lib/formulaires";
export async function creerEquipe(prevState, formData) {
    const session = await requireRole("admin");
    const valeurs = valeursDe(formData, ["name"]);
    if (valeurs.name.length < 2)
        return { erreur: "Le nom de l'équipe est obligatoire (2 caractères minimum).", valeurs };
    try {
        await apiEquipes.creer({ name: valeurs.name }, session.apiToken);
    }
    catch (e) {
        if (e instanceof ApiError)
            return { erreur: e.message, valeurs };
        throw e;
    }
    revalidatePath("/equipes");
    return { ok: true };
}
export async function supprimerEquipe(formData) {
    const session = await requireRole("admin");
    let erreur = null;
    try {
        await apiEquipes.supprimer(texte(formData, "id"), session.apiToken);
    }
    catch (e) {
        if (!(e instanceof ApiError))
            throw e;
        erreur = e.message;
    }
    revalidatePath("/", "layout");
    if (erreur)
        echecVers("/equipes", erreur);
}
export async function ajouterMembre(formData) {
    const session = await requireRole("admin");
    const userId = entierPositif(texte(formData, "userId"));
    let erreur = null;
    if (!userId)
        erreur = "Choisis un utilisateur à ajouter.";
    else {
        try {
            await apiEquipes.ajouterMembre(texte(formData, "id"), userId, session.apiToken);
        }
        catch (e) {
            if (!(e instanceof ApiError))
                throw e;
            erreur = e.message;
        }
    }
    revalidatePath("/equipes");
    if (erreur)
        echecVers("/equipes", erreur);
}
export async function retirerMembre(formData) {
    const session = await requireRole("admin");
    let erreur = null;
    try {
        await apiEquipes.retirerMembre(texte(formData, "id"), texte(formData, "userId"), session.apiToken);
    }
    catch (e) {
        if (!(e instanceof ApiError))
            throw e;
        erreur = e.message;
    }
    revalidatePath("/equipes");
    if (erreur)
        echecVers("/equipes", erreur);
}

export async function renommerEquipe(formData: FormData) {
    const session = await requireRole("admin");
    const name = texte(formData, "name");
    let erreur = name.length < 2 ? "Le nom de l'équipe est obligatoire (2 caractères minimum)." : null;
    if (!erreur) {
        try {
            await apiEquipes.modifier(texte(formData, "id"), { name }, session.apiToken);
        }
        catch (e) {
            if (!(e instanceof ApiError))
                throw e;
            erreur = e.message;
        }
    }
    revalidatePath("/", "layout");
    if (erreur)
        echecVers("/equipes", erreur);
}
