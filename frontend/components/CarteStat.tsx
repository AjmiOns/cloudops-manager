export default function CarteStat({ titre, valeur, icone: Icone, ton = "defaut", children, }: any) {
    return (<div className="card carte-stat h-100">
      <div className="d-flex justify-content-between align-items-start gap-3">
        <p className="text-secondary small mb-0">{titre}</p>
        <span className={`puce puce-${ton}`}>
          <Icone size={18} aria-hidden="true"/>
        </span>
      </div>
      <p className={`stat-valeur ${ton === "crit" ? "text-crit" : ""}`}>{valeur}</p>
      {children && <div className="small text-secondary mt-3">{children}</div>}
    </div>);
}
