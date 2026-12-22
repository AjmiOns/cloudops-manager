// Libellé + champ (+ aide) : évite de répéter le même balisage dans chaque formulaire.
export default function Champ({ label, id, aide, className = "mb-3", children, }: any) {
    return (<div className={className}>
      <label className="form-label" htmlFor={id}>
        {label}
      </label>
      {children}
      {aide && <div className="form-text">{aide}</div>}
    </div>);
}
