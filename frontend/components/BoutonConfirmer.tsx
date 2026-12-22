"use client";
export default function BoutonConfirmer({ libelle, message, className = "btn btn-sm btn-outline-danger", }: any) {
    return (<button className={className} onClick={(evenement) => {
            if (!window.confirm(message))
                evenement.preventDefault();
        }}>
      {libelle}
    </button>);
}
