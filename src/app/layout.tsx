import type { Metadata, Viewport } from "next";
import Script from "next/script";
import localFont from "next/font/local";
import "./globals.css";
import { Providers } from "@/components/providers";
import { CustomCursor } from "@/components/CustomCursor";
import { GlobalLoader } from "@/components/ui/global-loader";

// Fonts are self-hosted (variable latin subsets) so builds never depend on Google Fonts being reachable.
// Display font - Bold geometric elegance for hero headlines
const outfit = localFont({
  src: "./fonts/outfit-latin-wght-normal.woff2",
  variable: "--font-outfit",
  display: "swap",
  weight: "100 900",
});

// Heading font - Open, precise, distinctive for section titles
const manrope = localFont({
  src: "./fonts/manrope-latin-wght-normal.woff2",
  variable: "--font-manrope",
  display: "swap",
  weight: "200 800",
});

// Body font - Screen-optimized clarity for readability
const interDisplay = localFont({
  src: "./fonts/inter-latin-wght-normal.woff2",
  variable: "--font-inter",
  display: "swap",
  weight: "100 900",
});

const SITE_NAME = "RokiRoy Digital";
const SITE_TITLE = "Roki Roy | Freelance Web & App Developer in India";
const SITE_DESCRIPTION =
  "Roki Roy is a freelance full-stack developer in Siliguri, India. He builds websites, web apps and mobile apps for startups, from design through deployment.";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.rokiroy.in"),
  title: {
    default: SITE_TITLE,
    template: "%s | RokiRoy Digital",
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "web development",
    "web app development",
    "mobile app development",
    "UI/UX design",
    "Next.js developer",
    "React developer",
    "Flutter developer",
    "freelance web developer India",
    "freelance full-stack developer",
    "freelance web developer for startups",
    "freelance app developer",
    "startup web app development",
    "Siliguri freelance developer",
  ],
  authors: [{ name: "Roki Roy", url: "https://www.rokiroy.in" }],
  creator: "Roki Roy",
  publisher: "RokiRoy Digital",
  category: "technology",
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    url: "https://www.rokiroy.in",
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    locale: "en_US",
    images: [
      {
        url: "/opengraph-image.jpg",
        width: 1200,
        height: 630,
        alt: "Roki Roy — Freelance Web & App Developer in India",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    site: "@rokiroydev",
    creator: "@rokiroydev",
    images: ["/twitter-image.jpg"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8fafc" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0f" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const analyticsId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
  const validAnalyticsId = analyticsId && /^G-[A-Z0-9]+$/.test(analyticsId) ? analyticsId : undefined;
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className={`${interDisplay.variable} ${manrope.variable} ${outfit.variable} font-sans antialiased noise`}>
        {validAnalyticsId && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${validAnalyticsId}`} strategy="afterInteractive" />
            <Script id="google-analytics" strategy="afterInteractive">{`
              window.dataLayer = window.dataLayer || [];
              function gtag(){window.dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${validAnalyticsId}');
            `}</Script>
          </>
        )}
        <Script id="microsoft-clarity" strategy="afterInteractive">
          {`(function(c,l,a,r,i,t,y){
            c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
            t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
            y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
          })(window, document, "clarity", "script", "zpjf1c0wah");`}
        </Script>
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9948218546114476"
          crossOrigin="anonymous"
        />
        <GlobalLoader />
        <Providers>
          <CustomCursor />
          {children}
        </Providers>
      </body>
    </html>
  );
}
