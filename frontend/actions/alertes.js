"use server";
import { revalidatePath } from "next/cache";
import { ApiError, apiAlertes } from "@/lib/api";
import { requireRole } from "@/lib/auth";
async function changerEtat(formData, operation) {
    const session = await requireRole("admin", "devops");
    try {
        await apiAlertes[operation](String(formData.get("id")), session.apiToken);
    }
    catch (e) {
        if (!(e instanceof ApiError))
            throw e;
        // 409 (déjà traitée) : l'état voulu est atteint, on ne fait pas planter la page.
        console.error("Action sur l'alerte refusée :", e.message);
    }
    // Le badge de la navbar est dans le layout : on revalide tout l'arbre.
    revalidatePath("/", "layout");
}
// Utilisées directement comme action de <form> : elles reçoivent formData seul.
export async function acquitterAlerte(formData) {
    await changerEtat(formData, "acquitter");
}
export async function resoudreAlerte(formData) {
    await changerEtat(formData, "resoudre");
}
