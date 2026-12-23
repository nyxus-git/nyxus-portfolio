import type { Metadata } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import "./globals.css";
import { VisitorTracker } from "@/components/analytics/VisitorTracker";

const sans = IBM_Plex_Sans({ variable: "--plex-sans", subsets: ["latin"], weight: ["400", "600"] });
const mono = IBM_Plex_Mono({ variable: "--plex-mono", subsets: ["latin"], weight: ["400", "500"] });

export const metadata: Metadata = {
  title: "Rohan Mane | AI Engineer",
  description:
    "Portfolio of Rohan Mane, AI Engineer, ML Researcher, and Full Stack Developer. Python backends, LLM features and local models.",
  keywords: [
    "AI Engineer",
    "Machine Learning",
    "Deep Learning",
    "Portfolio",
    "Rohan Mane",
    "Python",
    "PyTorch",
    "TensorFlow",
    "Full Stack Developer",
    "Open Source",
  ],
  authors: [{ name: "Rohan Mane" }],
  creator: "Rohan Mane",
  openGraph: {
    title: "Rohan Mane | AI Engineer",
    description: "Python backends, LLM features and local models.",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Rohan Mane | AI Engineer",
    description: "Python backends, LLM features and local models.",
    creator: "@NyxusXplore",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body>
        <VisitorTracker />
        {children}
      </body>
    </html>
  );
}
