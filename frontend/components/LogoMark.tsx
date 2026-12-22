// Trois barres décroissantes : le motif "barre d'usage" repris partout dans l'interface.
export default function LogoMark({ taille = 24, className = "" }: any) {
    return (<svg viewBox="0 0 24 24" width={taille} height={taille} className={className} aria-hidden="true">
      <rect x="3" y="4" width="18" height="4" rx="1.5" fill="currentColor"/>
      <rect x="3" y="10" width="13" height="4" rx="1.5" fill="currentColor" opacity="0.7"/>
      <rect x="3" y="16" width="8" height="4" rx="1.5" fill="currentColor" opacity="0.45"/>
    </svg>);
}
