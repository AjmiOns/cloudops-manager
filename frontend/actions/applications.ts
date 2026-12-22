"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ApiError, apiApplications } from "@/lib/api";
import { requireRole } from "@/lib/auth";
import { entierPositif, texte, valeursDe } from "@/lib/formulaires";
import { STATUTS_APPLICATION } from "@/lib/types";
const CHAMPS = ["name", "version", "status", "serverId", "environmentId"];
function valider(v) {
    if (v.name.length < 2)
        return "Le nom est obligatoire (2 caractères minimum).";
    if (!v.version)
        return "La version est obligatoire (ex. 1.4.2).";
    if (!STATUTS_APPLICATION.some((s) => s === v.status))
        return "Choisis un statut.";
    if (!entierPositif(v.serverId))
        return "Choisis le serveur qui héberge l'application.";
    if (!entierPositif(v.environmentId))
        return "Choisis un environnement.";
    return null;
}
export async function enregistrerApplication(prevState, formData) {
    const session = await requireRole("admin", "devops");
    const id = texte(formData, "id");
    const valeurs = valeursDe(formData, CHAMPS);
    const erreur = valider(valeurs);
    if (erreur)
        return { erreur, valeurs };
    const corps = {
        name: valeurs.name,
        version: valeurs.version,
        status: valeurs.status,
        serverId: Number(valeurs.serverId),
        environmentId: Number(valeurs.environmentId),
    };
    try {
        if (id)
            await apiApplications.modifier(id, corps, session.apiToken);
        else
            await apiApplications.creer(corps, session.apiToken);
    }
    catch (e) {
        if (e instanceof ApiError)
            return { erreur: e.message, valeurs };
        throw e;
    }
    revalidatePath("/", "layout");
    redirect("/applications");
}
export async function supprimerApplication(formData) {
    const session = await requireRole("admin", "devops");
    try {
        await apiApplications.supprimer(texte(formData, "id"), session.apiToken);
    }
    catch (e) {
        if (!(e instanceof ApiError))
            throw e;
        console.error("Suppression refusée :", e.message);
    }
    revalidatePath("/", "layout");
}
