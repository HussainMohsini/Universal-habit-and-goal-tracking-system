import type { Metadata } from "next";
import { Fraunces, Source_Sans_3, Vazirmatn } from "next/font/google";
import { AppShell } from "@/components/AppShell";
import { I18nProvider, LOCALE_STORAGE_KEY } from "@/lib/i18n";
import "./globals.css";

const display = Fraunces({
  variable: "--font-display",
  subsets: ["latin"],
});

const body = Source_Sans_3({
  variable: "--font-body",
  subsets: ["latin"],
});

const faFont = Vazirmatn({
  variable: "--font-fa",
  subsets: ["arabic", "latin"],
});

export const metadata: Metadata = {
  title: "Universal Tracker",
  description:
    "Create and track customizable plans, goals, habits, and projects on your schedule.",
};

// Apply the persisted locale's lang/dir before hydration to avoid an LTR flash.
const dirScript = `try{var l=localStorage.getItem(${JSON.stringify(LOCALE_STORAGE_KEY)});if(l==="fa"){document.documentElement.lang="fa";document.documentElement.dir="rtl";}}catch(e){}`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: dirScript }} />
      </head>
      <body
        className={`${display.variable} ${body.variable} ${faFont.variable} antialiased`}
      >
        <I18nProvider>
          <AppShell>{children}</AppShell>
        </I18nProvider>
      </body>
    </html>
  );
}
