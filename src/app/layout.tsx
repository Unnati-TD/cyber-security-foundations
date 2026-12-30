import type { Metadata } from 'next';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/nunito/700.css';
import '@fontsource/nunito/800.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/600.css';
import './globals.css';
import { ThemeProvider } from '@/components/layout/theme-provider';
import { TopNav } from '@/components/layout/top-nav';
import { Footer } from '@/components/layout/footer';

export const metadata: Metadata = {
  title: 'Cyber Foundations Lab — Learn Cybersecurity by Doing',
  description:
    'Beginner-friendly, interactive, offline-capable cybersecurity learning platform with 8 hands-on labs, optional simulated terminal, final assessment, and local PDF certificates.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="flex min-h-screen flex-col">
        <ThemeProvider>
          <TopNav />
          <main className="flex-1">{children}</main>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
