import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Canuckle Answers - Today's Answer, Archive & Solver",
  description: "Get today's Canuckle answer, browse the archive of past puzzles, and use our solver to help you win!",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased bg-white">
        {children}
      </body>
    </html>
  );
}
