import { redirect } from "next/navigation";
// Petites aides partagées par les Server Actions.
export function texte(formData, nom) {
    return String(formData.get(nom) ?? "").trim();
}
// Relit les champs d'un formulaire sous forme de chaînes : sert à réafficher la saisie après une erreur.
export function valeursDe(formData, noms) {
    return Object.fromEntries(noms.map((nom) => [nom, texte(formData, nom)]));
}
export function entierPositif(valeur) {
    const n = Number(valeur);
    return Number.isInteger(n) && n > 0 ? n : null;
}
// Action sans état qui échoue : on revient sur la page avec le message dans l'URL (?erreur=...).
// À appeler HORS d'un try/catch, car redirect() lève une exception interne.
export function echecVers(chemin, message) {
    redirect(`${chemin}?erreur=${encodeURIComponent(message)}`);
}
