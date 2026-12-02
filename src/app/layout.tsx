import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Talent Opportunity Platform",
    template: "%s · Talent Opportunity Platform",
  },
  description: "A trusted employment platform connecting job seekers and verified employers.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans">{children}</body>
    </html>
  );
}
