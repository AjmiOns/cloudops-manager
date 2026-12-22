export default function EnTetePage({ titre, description, actions }: any) {
    return (<div className="entete-page">
      <div>
        <h1>{titre}</h1>
        {description && <p>{description}</p>}
      </div>
      {actions && <div className="d-flex align-items-center gap-2 flex-wrap">{actions}</div>}
    </div>);
}
