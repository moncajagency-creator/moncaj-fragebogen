import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MONCAJ Agency",
  robots: { index: false, follow: false },
  icons: { icon: "/zeichen.svg" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de" className="h-full antialiased">
      <body className="buehne min-h-full flex flex-col">{children}</body>
    </html>
  );
}
