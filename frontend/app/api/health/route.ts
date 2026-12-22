export const dynamic = "force-dynamic";
// Utilisée par le HEALTHCHECK Docker et par le load balancer.
export function GET() {
    return Response.json({ status: "ok" });
}
