"use client";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
const MARGE = { haut: 12, droite: 12, bas: 26, gauche: 42 };
const COULEUR_CPU = "#0b7a75";
const COULEUR_RAM = "#4a5fc1";
// Vrai uniquement dans le navigateur : évite un écart d'heure (fuseau) entre serveur et client.
const estClient = () => true;
const estServeur = () => false;
const abonnement = () => () => { };
/** Courbes CPU / RAM en SVG pur (aucune dépendance), avec ligne de seuil et infobulle au survol. */
export default function GraphiqueMetriques({ points, seuil, hauteur = 280, }: any) {
    const conteneur = useRef(null);
    const [largeur, setLargeur] = useState(640);
    const [survol, setSurvol] = useState(null);
    const client = useSyncExternalStore(abonnement, estClient, estServeur);
    const uid = useId().replace(/:/g, "");
    useEffect(() => {
        const element = conteneur.current;
        if (!element)
            return;
        const observateur = new ResizeObserver(([entree]) => {
            if (entree)
                setLargeur(Math.max(240, Math.floor(entree.contentRect.width)));
        });
        observateur.observe(element);
        return () => observateur.disconnect();
    }, []);
    const n = points.length;
    if (n === 0)
        return <p className="text-secondary mb-0">Aucune mesure sur cette période.</p>;
    const largeurUtile = largeur - MARGE.gauche - MARGE.droite;
    const hauteurUtile = hauteur - MARGE.haut - MARGE.bas;
    const x = (i) => MARGE.gauche + (n <= 1 ? 0 : (i / (n - 1)) * largeurUtile);
    const y = (v) => MARGE.haut + hauteurUtile - (Math.min(Math.max(v, 0), 100) / 100) * hauteurUtile;
    const trace = (valeurs) => valeurs.map((v, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
    const cpu = points.map((p) => p.cpuUsage);
    const ram = points.map((p) => p.ramUsage);
    const aire = `${trace(cpu)} L${x(n - 1).toFixed(1)} ${y(0).toFixed(1)} L${x(0).toFixed(1)} ${y(0).toFixed(1)} Z`;
    const heure = (iso) => new Date(iso).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
    const nbEtiquettes = largeur < 480 ? 3 : 6;
    const etiquettes = Array.from({ length: nbEtiquettes }, (_, k) => Math.round((k / (nbEtiquettes - 1)) * (n - 1)));
    function survoler(evenement) {
        const boite = evenement.currentTarget.getBoundingClientRect();
        const i = Math.round(((evenement.clientX - boite.left - MARGE.gauche) / largeurUtile) * (n - 1));
        setSurvol(Math.min(Math.max(i, 0), n - 1));
    }
    const dernier = points[n - 1];
    const retourner = survol !== null && x(survol) > largeur * 0.6;
    return (<div>
      <ul className="list-inline small text-secondary mb-3">
        <li className="list-inline-item me-3">
          <span className="d-inline-block align-middle me-1" style={{ width: 16, height: 3, background: COULEUR_CPU }}/>
          CPU
        </li>
        <li className="list-inline-item me-3">
          <span className="d-inline-block align-middle me-1" style={{ width: 16, height: 3, background: COULEUR_RAM }}/>
          Mémoire
        </li>
        {seuil !== undefined && (<li className="list-inline-item">
            <span className="d-inline-block align-middle me-1" style={{ width: 16, borderTop: "2px dashed #dc3545" }}/>
            Seuil d&apos;alerte, {seuil} %
          </li>)}
      </ul>

      <div ref={conteneur} className="graphique position-relative">
        <svg width={largeur} height={hauteur} role="img" aria-label={`Utilisation CPU et mémoire. Dernières valeurs : CPU ${Math.round(dernier.cpuUsage)} %, mémoire ${Math.round(dernier.ramUsage)} %.`} onPointerMove={survoler} onPointerLeave={() => setSurvol(null)}>
          <defs>
            <linearGradient id={`${uid}-aire`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={COULEUR_CPU} stopOpacity="0.2"/>
              <stop offset="100%" stopColor={COULEUR_CPU} stopOpacity="0"/>
            </linearGradient>
          </defs>

          {[0, 25, 50, 75, 100].map((graduation) => (<g key={graduation}>
              <line x1={MARGE.gauche} x2={largeur - MARGE.droite} y1={y(graduation)} y2={y(graduation)} stroke="#e3e8eb"/>
              <text x={MARGE.gauche - 8} y={y(graduation)} textAnchor="end" dominantBaseline="middle" fontSize="11" fill="#6c7a84">
                {graduation} %
              </text>
            </g>))}

          {client &&
            etiquettes.map((i) => (<text key={i} x={x(i)} y={hauteur - 8} fontSize="11" fill="#6c7a84" textAnchor={i === 0 ? "start" : i === n - 1 ? "end" : "middle"}>
                {heure(points[i].timestamp)}
              </text>))}

          {seuil !== undefined && (<line x1={MARGE.gauche} x2={largeur - MARGE.droite} y1={y(seuil)} y2={y(seuil)} stroke="#dc3545" strokeDasharray="4 4"/>)}

          <path d={aire} fill={`url(#${uid}-aire)`}/>
          <path d={trace(cpu)} fill="none" stroke={COULEUR_CPU} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round"/>
          <path d={trace(ram)} fill="none" stroke={COULEUR_RAM} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round"/>

          {survol !== null && (<g>
              <line x1={x(survol)} x2={x(survol)} y1={MARGE.haut} y2={MARGE.haut + hauteurUtile} stroke="#9aa7af"/>
              <circle cx={x(survol)} cy={y(cpu[survol])} r="4" fill="#fff" stroke={COULEUR_CPU} strokeWidth="2"/>
              <circle cx={x(survol)} cy={y(ram[survol])} r="4" fill="#fff" stroke={COULEUR_RAM} strokeWidth="2"/>
            </g>)}
        </svg>

        {survol !== null && (<div className="bulle card shadow-sm px-3 py-2 small" style={retourner ? { right: largeur - x(survol) + 12 } : { left: x(survol) + 12 }}>
            <div className="fw-semibold tabulaire">{heure(points[survol].timestamp)}</div>
            <div className="d-flex justify-content-between gap-3">
              <span className="text-secondary">CPU</span>
              <span className="tabulaire fw-semibold">{Math.round(cpu[survol])} %</span>
            </div>
            <div className="d-flex justify-content-between gap-3">
              <span className="text-secondary">Mémoire</span>
              <span className="tabulaire fw-semibold">{Math.round(ram[survol])} %</span>
            </div>
          </div>)}
      </div>
    </div>);
}
