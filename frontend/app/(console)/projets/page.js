import PageAVenir from "@/components/PageAVenir";
import { requireUser } from "@/lib/auth";
export const metadata = { title: "Projets" };
export default async function Projets() {
    await requireUser();
    return <PageAVenir titre="Projets" description="Projets, équipes affectées et environnements." seance={6}/>;
}
