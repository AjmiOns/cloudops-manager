// Affiché automatiquement pendant que page.tsx attend l'API.
export default function Loading() {
    return (<div className="text-center py-5">
      <div className="spinner-border" role="status"/>
      <p className="mt-3 text-secondary">Récupération des serveurs…</p>
    </div>);
}
