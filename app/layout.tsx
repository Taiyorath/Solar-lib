import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VISUAL KNOWLEDGE GRAPH — 3D Resource Library & Research Archive",
  description: "An immersive 3D personal knowledge universe and living visual graph for developers, designers, and creative engineers.",
  keywords: ["Knowledge Graph", "Three.js", "React Three Fiber", "3D Web", "Developer Resources", "Research Archive"],
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Archive 3D",
  },
  other: {
    "mobile-web-app-capable": "yes",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#070809",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark bg-[#070809] text-[#F1F3F2]">
      <body className="antialiased overflow-hidden select-none bg-[#070809] touch-manipulation">
        {children}
      </body>
    </html>
  );
}

