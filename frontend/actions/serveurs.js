"use server";
import { revalidatePath } from "next/cache";
import { ApiError, apiServeurs } from "@/lib/api";
import { requireRole } from "@/lib/auth";
// Séance 6 : on ajoutera ici enregistrerServeur (création + modification).
export async function supprimerServeur(formData) {
    const session = await requireRole("admin", "devops");
    try {
        await apiServeurs.supprimer(String(formData.get("id")), session.apiToken);
    }
    catch (e) {
        if (!(e instanceof ApiError))
            throw e;
        console.error("Suppression refusée :", e.message);
    }
    revalidatePath("/", "layout");
}
