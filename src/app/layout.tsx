import React from 'react';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Providers from './providers';
import Navbar from '../components/Navbar';
import CartDrawer from '../components/CartDrawer';
import Footer from '../components/Footer';
import Script from 'next/script';

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' });

export const metadata: Metadata = {
  title: 'ImmersaShop | Premium AR/VR E-Commerce',
  description: 'Explore premium products in interactive 3D, WebAR, and an immersive VR virtual showroom directly in your browser.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const crispId = process.env.NEXT_PUBLIC_CRISP_WEBSITE_ID || '';

  return (
    <html lang="en">
      <body className={`${inter.variable} font-sans bg-[#0A0E1A] text-white min-h-screen flex flex-col antialiased`}>
        <Providers>
          <Navbar />
          <CartDrawer />
          <main className="flex-1 w-full">
            {children}
          </main>
          <Footer />
        </Providers>
        
        {/* Optional Crisp Live Chat Widget */}
        {crispId && (
          <Script id="crisp-chat" strategy="afterInteractive">
            {`
              window.$crisp=[];window.CRISP_WEBSITE_ID="${crispId}";
              (function(){d=document;s=d.createElement("script");s.src="https://client.crisp.chat/l.js";s.async=1;d.getElementsByTagName("head")[0].appendChild(s);})();
            `}
          </Script>
        )}
      </body>
    </html>
  );
}
