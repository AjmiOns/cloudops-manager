import Link from "next/link";
export default function ServeurIntrouvable() {
    return (<div className="text-center py-5">
      <h1 className="h4">Serveur introuvable</h1>
      <p className="text-secondary">Aucun serveur ne correspond à cet identifiant.</p>
      <Link href="/serveurs" className="btn btn-light">
        Retour aux serveurs
      </Link>
    </div>);
}
