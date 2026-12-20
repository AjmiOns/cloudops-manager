export function ilYa(iso) {
    const minutes = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
    if (minutes < 1)
        return "à l'instant";
    if (minutes < 60)
        return `il y a ${minutes} min`;
    if (minutes < 1440)
        return `il y a ${Math.floor(minutes / 60)} h`;
    return `il y a ${Math.floor(minutes / 1440)} j`;
}
export function pourcent(valeur) {
    return `${Math.round(valeur)} %`;
}
export function dateCourte(iso) {
    return new Date(iso).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" });
}
