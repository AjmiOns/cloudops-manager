import { cookies } from "next/headers";
import { NextResponse } from "next/server";
// Atterrissage après un 401 de l'API : on efface le cookie de session puis on renvoie vers /login.
// (Un cookie ne peut pas être supprimé pendant le rendu d'une page, d'où cette route.)
export async function GET(request: Request) {
    (await cookies()).delete("mySession");
    return NextResponse.redirect(new URL("/login?expiree=1", request.url));
}
