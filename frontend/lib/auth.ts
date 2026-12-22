import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { signToken, verifyToken } from "./jwt";
export async function createSession(user) {
    const token = await signToken(user);
    const store = await cookies();
    store.set("mySession", token, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.COOKIE_SECURE === "true",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
    });
}
export async function destroySession() {
    (await cookies()).delete("mySession");
}
export async function getSession(): Promise<any> {
    return verifyToken((await cookies()).get("mySession")?.value);
}
export async function requireUser(): Promise<any> {
    const session = await getSession();
    if (!session)
        redirect("/login");
    return session;
}
// Garde par rôle : requireRole("admin", "devops") laisse passer ces deux rôles seulement.
export async function requireRole(...roles) {
    const session = await requireUser();
    if (!roles.includes(session.role))
        redirect("/");
    return session;
}
