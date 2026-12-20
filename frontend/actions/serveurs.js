"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ApiError, apiServeurs } from "@/lib/api";
import { requireRole } from "@/lib/auth";
import { entierPositif, texte, valeursDe } from "@/lib/formulaires";
import { ENVIRONNEMENTS, STATUTS_SERVEUR } from "@/lib/types";
const CHAMPS = ["name", "provider", "region", "ip", "cpu", "ram", "storage", "environment", "status", "projectId"];
const IPV4 = /^(\d{1,3}\.){3}\d{1,3}$/;
function valider(v) {
    if (v.name.length < 2)
        return "Le nom est obligatoire (2 caractères minimum).";
    if (!v.provider)
        return "Le fournisseur est obligatoire.";
    if (!v.region)
        return "La région est obligatoire.";
    if (!IPV4.test(v.ip) || v.ip.split(".").some((n) => Number(n) > 255))
        return "L'adresse IP doit être une IPv4 valide (ex. 203.0.113.10).";
    if (!entierPositif(v.cpu))
        return "Le nombre de vCPU doit être un entier positif.";
    if (!entierPositif(v.ram))
        return "La mémoire (Go) doit être un entier positif.";
    if (!entierPositif(v.storage))
        return "Le stockage (Go) doit être un entier positif.";
    if (!ENVIRONNEMENTS.some((e) => e === v.environment))
        return "Choisis un environnement.";
    if (!STATUTS_SERVEUR.some((s) => s === v.status))
        return "Choisis un statut.";
    return null;
}
// Création ET modification : la présence d'un id caché fait la différence.
export async function enregistrerServeur(prevState, formData) {
    const session = await requireRole("admin", "devops");
    const id = texte(formData, "id");
    const valeurs = valeursDe(formData, CHAMPS);
    const erreur = valider(valeurs);
    if (erreur)
        return { erreur, valeurs }; // on renvoie la saisie pour ne pas la perdre
    const corps = {
        name: valeurs.name,
        provider: valeurs.provider,
        region: valeurs.region,
        ip: valeurs.ip,
        cpu: Number(valeurs.cpu),
        ram: Number(valeurs.ram),
        storage: Number(valeurs.storage),
        environment: valeurs.environment,
        status: valeurs.status,
        projectId: valeurs.projectId ? Number(valeurs.projectId) : null,
    };
    try {
        if (id)
            await apiServeurs.modifier(id, corps, session.apiToken);
        else
            await apiServeurs.creer(corps, session.apiToken);
    }
    catch (e) {
        if (e instanceof ApiError)
            return { erreur: e.message, valeurs };
        throw e;
    }
    revalidatePath("/", "layout");
    redirect("/serveurs");
}
export async function supprimerServeur(formData) {
    const session = await requireRole("admin", "devops");
    try {
        await apiServeurs.supprimer(texte(formData, "id"), session.apiToken);
    }
    catch (e) {
        if (!(e instanceof ApiError))
            throw e;
        console.error("Suppression refusée :", e.message);
    }
    revalidatePath("/", "layout");
}
