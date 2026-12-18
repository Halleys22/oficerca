import type { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { currentUser } from "@/lib/auth";
import { VisualMotion } from "@/components/visual-motion";
import "./globals.css";
import "./visual-refresh.css";
export const metadata: Metadata = {
 title: { default: "OFICERCA · Tu problema, en buenas manos", template: "%s · OFICERCA" },
 description: "Encuentra profesionales cerca de ti. Demo funcional de fontanería doméstica en Cáceres.",
 robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";
export default async function RootLayout({ children }: { children: React.ReactNode }) {
 const user = await currentUser();
 const hostedPilot = process.env.OFICERCA_HOSTED_PILOT === "true" || process.env.VERCEL === "1";
 return <html lang="es"><body><a className="skip-link" href="#contenido">Saltar al contenido</a><Header user={user} hostedPilot={hostedPilot}/><VisualMotion/><main id="contenido">{children}</main><Footer hostedPilot={hostedPilot}/></body></html>;
}