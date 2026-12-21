"use server";
import { revalidatePath } from "next/cache";
import { ApiError, apiComptes } from "@/lib/api";
import { requireRole } from "@/lib/auth";
import { echecVers, texte } from "@/lib/formulaires";
const ROLES_API = ["ADMIN", "DEVOPS", "VIEWER"];
// L'API refuse (400) qu'on modifie ou supprime son propre compte : le message revient dans l'URL.
export async function changerRole(formData) {
    const session = await requireRole("admin");
    const role = texte(formData, "role");
    let erreur = null;
    if (!ROLES_API.includes(role))
        erreur = "Rôle inconnu.";
    else {
        try {
            await apiComptes.changerRole(texte(formData, "id"), role, session.apiToken);
        }
        catch (e) {
            if (!(e instanceof ApiError))
                throw e;
            erreur = e.message;
        }
    }
    revalidatePath("/utilisateurs");
    if (erreur)
        echecVers("/utilisateurs", erreur);
}
export async function supprimerUtilisateur(formData) {
    const session = await requireRole("admin");
    let erreur = null;
    try {
        await apiComptes.supprimer(texte(formData, "id"), session.apiToken);
    }
    catch (e) {
        if (!(e instanceof ApiError))
            throw e;
        erreur = e.message;
    }
    revalidatePath("/", "layout");
    if (erreur)
        echecVers("/utilisateurs", erreur);
}
