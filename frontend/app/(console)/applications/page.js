import PageAVenir from "@/components/PageAVenir";
import { requireUser } from "@/lib/auth";
export const metadata = { title: "Applications" };
export default async function Applications() {
    await requireUser();
    return <PageAVenir titre="Applications" description="Applications installées sur chaque serveur : version, environnement, statut." seance={6}/>;
}
