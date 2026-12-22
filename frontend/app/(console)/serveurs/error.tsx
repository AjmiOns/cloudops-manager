"use client"; // un error boundary est forcément un composant client
export default function Error({ error, retry }: any) {
    return (<div className="alert alert-danger">
      <p className="fw-semibold mb-1">L&apos;application a rencontré un problème.</p>
      <p className="small">{error.message}</p>
      <button className="btn btn-sm btn-outline-danger" onClick={() => retry()}>
        Réessayer
      </button>
    </div>);
}
