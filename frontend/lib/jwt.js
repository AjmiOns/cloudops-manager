import { SignJWT, jwtVerify } from "jose";
// Pas d'import de next/headers ici : ce fichier doit rester utilisable dans proxy.ts.
function cle() {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
        if (process.env.NODE_ENV === "production")
            throw new Error("JWT_SECRET est obligatoire en production.");
        return new TextEncoder().encode("secret-de-developpement-uniquement");
    }
    return new TextEncoder().encode(secret);
}
export async function signToken(payload) {
    return new SignJWT({ ...payload })
        .setProtectedHeader({ alg: "HS256" })
        .setIssuedAt()
        .setExpirationTime("7d")
        .sign(cle());
}
export async function verifyToken(token) {
    if (!token)
        return null;
    try {
        const { payload } = await jwtVerify(token, cle());
        if (typeof payload.apiToken !== "string")
            return null;
        return payload;
    }
    catch {
        return null; // signature invalide ou jeton expiré
    }
}
