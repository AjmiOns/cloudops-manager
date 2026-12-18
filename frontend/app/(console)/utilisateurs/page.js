import PageAVenir from "@/components/PageAVenir";
import { requireRole } from "@/lib/auth";
export const metadata = { title: "Utilisateurs" };
export default async function Utilisateurs() {
    await requireRole("admin");
    return <PageAVenir titre="Utilisateurs" description="Comptes et rôles (Administrateur, DevOps, Lecteur)." seance={6}/>;
}
