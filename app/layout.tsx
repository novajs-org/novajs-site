import type { Metadata, Viewport } from "next";
import { Google_Sans_Code, Google_Sans_Flex } from "next/font/google";
import "./globals.css";

const sans = Google_Sans_Flex({ subsets: ["latin"], axes: ["ROND"], variable: "--font-sans", adjustFontFallback: false });
const code = Google_Sans_Code({ subsets: ["latin"], variable: "--font-code", adjustFontFallback: false });

const title = "NovaJS: change one thing, update one thing";
const description =
  "A UI framework that updates only the part of the page that changed. Components run once, and JSX compiles to real DOM.";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL ?? "http://localhost:3100"),
  title,
  description,
  openGraph: { title, description, type: "website", siteName: "NovaJS" },
  twitter: { card: "summary_large_image", title, description }
};

export const viewport: Viewport = { themeColor: "#071226", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${code.variable}`}>
      <body>{children}</body>
    </html>
  );
}
