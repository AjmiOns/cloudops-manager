import PageAVenir from "@/components/PageAVenir";
import { requireRole } from "@/lib/auth";
export const metadata = { title: "Seuils d'alerte" };
export default async function Seuils() {
    await requireRole("admin", "devops");
    return <PageAVenir titre="Seuils d'alerte" description="Seuils CPU / RAM qui déclenchent une alerte, avec leur gravité." seance={6}/>;
}
