import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/lib/store";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const space = Space_Grotesk({ subsets: ["latin"], variable: "--font-space", display: "swap" });

export const metadata = {
  title: { default: "Cadence — product delivery workspace", template: "%s · Cadence" },
  description: "Cadence keeps software teams in rhythm: projects, boards, issues, analytics and goals in one calm workspace.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${space.variable}`}>
      <body><StoreProvider>{children}</StoreProvider></body>
    </html>
  );
}
