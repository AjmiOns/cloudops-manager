"use server";
import { decodeJwt } from "jose";
import { redirect } from "next/navigation";
import { apiAuth } from "@/lib/api";
import { createSession, destroySession } from "@/lib/auth";
function messageDe(e) {
    return e instanceof Error ? e.message : "Une erreur inattendue est survenue.";
}
function roleDepuis(valeur) {
    const brut = String(valeur ?? "").toLowerCase();
    return brut === "admin" || brut === "devops" ? brut : "viewer";
}
export async function inscription(prevState, formData) {
    const fullName = String(formData.get("fullName") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim().toLowerCase();
    const password = String(formData.get("password") ?? "");
    if (fullName.length < 2)
        return { erreur: "Saisis ton nom complet." };
    if (!email.includes("@"))
        return { erreur: "Saisis une adresse e-mail valide." };
    if (password.length < 8)
        return { erreur: "Le mot de passe fait au moins 8 caractères." };
    try {
        await apiAuth.inscription({ email, fullName, password });
    }
    catch (e) {
        return { erreur: messageDe(e) }; // e-mail déjà pris : message de l'API
    }
    redirect("/login"); // hors du try : redirect() lève une exception interne
}
export async function connexion(prevState, formData) {
    const email = String(formData.get("email") ?? "").trim().toLowerCase();
    const password = String(formData.get("password") ?? "");
    if (!email || !password)
        return { erreur: "E-mail et mot de passe obligatoires." };
    let profil;
    try {
        const { access_token } = await apiAuth.connexion({ email, password });
        const claims = decodeJwt(access_token); // lecture seule, pas de vérification
        profil = {
            id: Number(claims.id),
            role: roleDepuis(claims.role),
            email: String(claims.email ?? email),
            fullName: String(claims.fullName ?? email),
            apiToken: access_token,
        };
        await createSession(profil);
    }
    catch (e) {
        return { erreur: messageDe(e) };
    }
    // "suite" = page demandée avant la redirection vers /login (posée par proxy.ts).
    const suite = String(formData.get("suite") ?? "");
    const suiteValide = suite.startsWith("/") && !suite.startsWith("//") && !suite.includes("\\");
    redirect(suiteValide ? suite : "/");
}
export async function deconnexion() {
    await destroySession();
    redirect("/");
}
