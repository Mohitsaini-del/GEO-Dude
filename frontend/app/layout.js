import "./globals.css";
import "leaflet/dist/leaflet.css";
import { Space_Grotesk } from "next/font/google";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

export const metadata = {
  title: "GeoDude — AI Flood, Drought & Mountain Highway Intelligence",
  description:
    "Neo-brutalist GIS environmental intelligence platform for India: flood forecasting, soil moisture drought early warning, and mountain highway safety.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${GeistSans.variable} ${GeistMono.variable}`}
    >
      <body className="bg-[#F5F3EB] text-[#171717] font-sans overflow-hidden antialiased selection:bg-[#F5E642] selection:text-[#171717]">
        {children}
      </body>
    </html>
  );
}
