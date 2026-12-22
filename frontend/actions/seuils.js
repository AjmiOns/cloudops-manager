"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ApiError, apiSeuils } from "@/lib/api";
import { requireRole } from "@/lib/auth";
import { texte, valeursDe } from "@/lib/formulaires";
import { GRAVITES, METRIQUES } from "@/lib/types";
const CHAMPS = ["metricType", "threshold", "severity", "serverId"];
function valider(v) {
    if (!METRIQUES.some((m) => m === v.metricType))
        return "Choisis la métrique surveillée.";
    const seuil = Number(v.threshold);
    if (!v.threshold || Number.isNaN(seuil) || seuil < 1 || seuil > 100)
        return "Le seuil est un pourcentage entre 1 et 100.";
    if (!GRAVITES.some((g) => g === v.severity))
        return "Choisis une gravité.";
    if (!v.serverId)
        return "Choisis le serveur concerné.";
    return null;
}
export async function enregistrerSeuil(prevState, formData) {
    const session = await requireRole("admin", "devops");
    const id = texte(formData, "id");
    const valeurs = valeursDe(formData, CHAMPS);
    const erreur = valider(valeurs);
    if (erreur)
        return { erreur, valeurs };
    const corps = {
        metricType: valeurs.metricType,
        threshold: Number(valeurs.threshold),
        severity: valeurs.severity,
        serverId: valeurs.serverId ? Number(valeurs.serverId) : null,
    };
    try {
        if (id)
            await apiSeuils.modifier(id, corps, session.apiToken);
        else
            await apiSeuils.creer(corps, session.apiToken);
    }
    catch (e) {
        if (e instanceof ApiError)
            return { erreur: e.message, valeurs };
        throw e;
    }
    revalidatePath("/seuils");
    redirect("/seuils");
}
export async function supprimerSeuil(formData) {
    const session = await requireRole("admin", "devops");
    try {
        await apiSeuils.supprimer(texte(formData, "id"), session.apiToken);
    }
    catch (e) {
        if (!(e instanceof ApiError))
            throw e;
        console.error("Suppression refusée :", e.message);
    }
    revalidatePath("/seuils");
}
