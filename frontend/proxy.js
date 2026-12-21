import { NextResponse } from "next/server";
import { verifyToken } from "./lib/jwt";
// En Next 16, middleware.js est renommé proxy.js (fonction exportée : proxy).
export async function proxy(request) {
    const { pathname } = request.nextUrl;
    const session = await verifyToken(request.cookies.get("mySession")?.value);
    if (!session) {
        const url = new URL("/login", request.url);
        url.searchParams.set("suite", pathname);
        return NextResponse.redirect(url);
    }
    if (pathname.startsWith("/utilisateurs") && session.role !== "admin") {
        return NextResponse.redirect(new URL("/", request.url));
    }
    if (pathname.startsWith("/seuils") && session.role === "viewer") {
        return NextResponse.redirect(new URL("/", request.url));
    }
    return NextResponse.next();
}
export const config = {
    matcher: [
        "/",
        "/projets/:path*",
        "/equipes/:path*",
        "/serveurs/:path*",
        "/applications/:path*",
        "/monitoring/:path*",
        "/alertes/:path*",
        "/seuils/:path*",
        "/utilisateurs/:path*",
        "/profil/:path*",
    ],
};
