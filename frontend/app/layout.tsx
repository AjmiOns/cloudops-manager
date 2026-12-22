import "bootstrap/dist/css/bootstrap.min.css";
import "./globals.css";
// Polices chargées par le navigateur : la construction Docker ne dépend plus de Google Fonts.
const POLICES = "https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@200..800&family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@400;500;600&display=swap";

export const metadata = {
    title: { default: "CloudOps Manager", template: "%s | CloudOps" },
    description: "Projets, serveurs, applications, monitoring et alertes au même endroit.",
};
export default function RootLayout({ children }: any) {
    return (<html lang="fr">
      <head>
        <link rel="stylesheet" href={POLICES}/>
      </head>
      <body>{children}</body>
    </html>);
}
