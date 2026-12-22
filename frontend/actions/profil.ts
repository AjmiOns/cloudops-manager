"use server";
import { revalidatePath } from "next/cache";
import { ApiError, apiComptes } from "@/lib/api";
import { createSession, requireUser } from "@/lib/auth";
import { valeursDe } from "@/lib/formulaires";
export async function modifierProfil(prevState, formData) {
    const session = await requireUser();
    const valeurs = valeursDe(formData, ["fullName"]);
    const password = String(formData.get("password") ?? "");
    const confirmation = String(formData.get("confirmation") ?? "");
    if (valeurs.fullName.length < 2)
        return { erreur: "Saisis ton nom complet.", valeurs };
    if (password && password.length < 8)
        return { erreur: "Le mot de passe fait au moins 8 caractères.", valeurs };
    if (password !== confirmation)
        return { erreur: "Les deux mots de passe ne correspondent pas.", valeurs };
    try {
        await apiComptes.modifierProfil({ fullName: valeurs.fullName, ...(password ? { password } : {}) }, session.apiToken);
    }
    catch (e) {
        if (e instanceof ApiError)
            return { erreur: e.message, valeurs };
        throw e;
    }
    // Le nom affiché vient de NOTRE cookie : on le signe à nouveau avec la nouvelle valeur.
    await createSession({ ...session, fullName: valeurs.fullName });
    revalidatePath("/", "layout");
    return { ok: true, valeurs };
}
