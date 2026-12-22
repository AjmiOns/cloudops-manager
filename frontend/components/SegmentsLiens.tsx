import Link from "next/link";
export default function SegmentsLiens({ libelle, options, actif }: any) {
    return (<div role="group" aria-label={libelle} className="segments">
      {options.map((option) => (<Link key={option.valeur} href={option.href} className={`segment${option.valeur === actif ? " actif" : ""}`} aria-current={option.valeur === actif ? "true" : undefined}>
          {option.libelle}
        </Link>))}
    </div>);
}
