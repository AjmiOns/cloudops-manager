// Affiche le message d'erreur passé dans l'URL (?erreur=...) par une action sans état qui a échoué.
export default function BandeauErreur({ message }: any) {
    if (!message)
        return null;
    return (<p className="alerte-erreur" role="alert">
      {message}
    </p>);
}
