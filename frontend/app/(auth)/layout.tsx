import FlottePreview from "@/components/FlottePreview";
import LogoMark from "@/components/LogoMark";
export default function AuthLayout({ children }: any) {
    return (<div className="auth-grille">
      <section className="panneau-auth d-none d-lg-flex">
        <div className="d-flex align-items-center gap-2">
          <LogoMark taille={28} className="text-glow"/>
          <span className="marque-texte text-white">CloudOps</span>
        </div>

        <div style={{ maxWidth: "32rem" }}>
          <h2>Voyez ce qui tourne. Agissez quand ça ne tourne plus.</h2>
          <p className="mt-4 mb-4">
            Suivez vos projets, vos serveurs et vos applications, surveillez le CPU et la mémoire, et soyez alerté dès qu&apos;un seuil
            est dépassé.
          </p>
          <FlottePreview />
        </div>

        <p className="small mb-0" style={{ opacity: 0.6 }}>
          CloudOps Manager
        </p>
      </section>

      <main className="auth-formulaire">
        <div className="etroit w-100">
          <div className="d-flex d-lg-none align-items-center gap-2 mb-5">
            <LogoMark taille={28} className="text-brand"/>
            <span className="marque-texte">CloudOps</span>
          </div>
          {children}
        </div>
      </main>
    </div>);
}
