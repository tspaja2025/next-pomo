import type { Metadata } from "next";
import { Alata, Instrument_Sans, Red_Hat_Mono } from "next/font/google";
import "./globals.css";

const alata = Alata({
  variable: "--font-alata",
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
});

const instrumentSans = Red_Hat_Mono({
  variable: "--font-instrument-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const redHatMono = Instrument_Sans({
  variable: "--font-red-hat-mono",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Pomo - Tactile Focus Timer",
  description:
    "A tactile neumorphic Pomodoro timer, daily task planner, and focus analytics workspace.",
  openGraph: {
    title: "Pomo - Tactile Focus Timer",
    description:
      "A tactile neumorphic Pomodoro timer, daily task planner, and focus analytics workspace.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Pomo - Tactile Focus Timer",
    description:
      "A tactile neumorphic Pomodoro timer, daily task planner, and focus analytics workspace.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${alata.variable} ${instrumentSans.variable} ${redHatMono.variable} h-full antialiased`}
    >
      <body
        suppressHydrationWarning
        className="bg-light-surface text-light-on-surface font-body antialiased selection:bg-light-primary-container selection:text-light-on-primary-container min-h-screen overflow-x-hidden"
      >
        {children}
      </body>
    </html>
  );
}
