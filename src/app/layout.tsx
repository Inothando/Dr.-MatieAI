
import type {Metadata, Viewport} from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster"
import { ThemeProvider } from "@/components/theme-provider";
import { Space_Grotesk } from 'next/font/google';
import { Header } from '@/components/landing/header';
import { Footer } from '@/components/landing/footer';
import { Banner } from '@/components/banner';
import { FirebaseClientProvider } from '@/firebase/client-provider';
import { LocationProvider } from '@/context/location-provider';


export const metadata: Metadata = {
  metadataBase: new URL('https://www.drmatieai.online'),
  title: 'Dr. MatieAI™ (Pty) Ltd - Your AI Powered Health Assistant',
  description: 'Get instant health insights, personalized advice, and connect with healthcare professionals. Dr. MatieAI™ (Pty) Ltd provides AI-powered tools like a symptom checker, risk analysis, and easy booking for your health needs.',
  keywords: ['AI health', 'symptom checker', 'telemedicine', 'health assistant', 'medical advice', 'doctor booking', 'Dr. MatieAI', 'Dr. MatieAI (Pty) Ltd'],
  alternates: {
    canonical: 'https://www.drmatieai.online',
  },
  openGraph: {
    title: 'Dr. MatieAI™ (Pty) Ltd - Your AI Powered Health Assistant',
    description: 'Get instant health insights and connect with healthcare professionals with Dr. MatieAI™ (Pty) Ltd.',
    url: 'https://www.drmatieai.online',
    siteName: 'Dr. MatieAI™ (Pty) Ltd',
    images: [
      {
        url: '/icon.png',
        width: 512,
        height: 512,
        alt: 'Dr. MatieAI™ (Pty) Ltd Logo',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Dr. MatieAI™ (Pty) Ltd - Your AI Powered Health Assistant',
    description: 'Get instant health insights and connect with healthcare professionals with Dr. MatieAI™ (Pty) Ltd.',
    images: ['/icon.png'], 
  },
  icons: {
    icon: [
        { url: '/favicon.ico', sizes: 'any' },
        { url: '/icon.png', type: 'image/png' },
    ],
    shortcut: '/favicon.ico',
    apple: '/apple-touch-icon.png',
    other: [
        { rel: 'icon', type: 'image/png', sizes: '16x16', url: '/favicon-16x16.png' },
        { rel: 'icon', type: 'image/png', sizes: '32x32', url: '/favicon-32x32.png' },
        { rel: 'icon', type: 'image/png', sizes: '192x192', url: '/android-chrome-192x192.png' },
        { rel: 'icon', type: 'image/png', sizes: '512x512', url: '/android-chrome-512x512.png' },
    ],
  },
  manifest: '/site.webmanifest',
  other: {
    'msapplication-TileColor': '#ffffff',
    'msapplication-TileImage': '/ms-icon-144x144.png',
    'msapplication-config': '/browserconfig.xml',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export const viewport: Viewport = {
  themeColor: '#ffffff',
};

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk',
});


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${spaceGrotesk.variable} font-body antialiased`}>
        <FirebaseClientProvider>
          <LocationProvider>
            <ThemeProvider
                attribute="class"
                defaultTheme="system"
                enableSystem
                disableTransitionOnChange
            >
              <Header />
              <Banner />
              <div className="flex-1">
                  <main className="flex-1">
                  {children}
                  </main>
              </div>
              <Footer />
              <Toaster />
            </ThemeProvider>
          </LocationProvider>
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
