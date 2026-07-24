import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Redline — spot contract risks before you sign",
  description: "Paste a freelance contract or brief and get it marked up with risks, plain-English explanations, and safer phrasing.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
