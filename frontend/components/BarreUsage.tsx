// Seuils communs : moins de 70 % normal, 70 % et plus avertissement, 90 % et plus critique.
export function classeUsage(valeur) {
    if (valeur >= 90)
        return "bg-crit";
    if (valeur >= 70)
        return "bg-avert";
    return "bg-cloud";
}
export default function BarreUsage({ valeur, etiquette = "Utilisation" }: any) {
    const v = Math.min(Math.max(valeur, 0), 100);
    return (<div className="progress" role="progressbar" aria-label={etiquette} aria-valuenow={Math.round(v)} aria-valuemin={0} aria-valuemax={100} style={{ height: 6 }}>
      <div className={`progress-bar ${classeUsage(v)}`} style={{ width: `${v}%` }}/>
    </div>);
}
