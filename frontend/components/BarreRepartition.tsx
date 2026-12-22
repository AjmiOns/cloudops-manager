export default function BarreRepartition({ segments }: any) {
    const total = segments.reduce((t, s) => t + s.valeur, 0) || 1;
    return (<div className="progress-stacked" style={{ height: 8 }} role="img" aria-label={segments.map((s) => `${s.valeur} ${s.libelle}`).join(", ")}>
      {segments
            .filter((s) => s.valeur > 0)
            .map((s) => (<div key={s.libelle} className="progress" style={{ width: `${(s.valeur / total) * 100}%` }}>
            <div className={`progress-bar ${s.classe}`}/>
          </div>))}
    </div>);
}
