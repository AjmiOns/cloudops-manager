"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
export default function RafraichissementAuto({ secondes }: any) {
    const router = useRouter();
    useEffect(() => {
        const id = setInterval(() => {
            // On ne recharge pas les données d'un onglet caché.
            if (document.visibilityState === "visible")
                router.refresh();
        }, secondes * 1000);
        return () => clearInterval(id);
    }, [router, secondes]);
    return <span className="text-secondary small">Actualisation automatique toutes les {secondes} s</span>;
}
