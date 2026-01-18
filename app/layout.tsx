import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
    title: 'GS Solar - AI Voicebot Demo',
    description: 'Ervaar hoe onze AI-voicebot uw klantcontact kan verlichten.',
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="nl">
            <body className={inter.className}>{children}</body>
        </html>
    );
}
