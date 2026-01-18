import VoiceWidget from '@/components/VoiceWidget';
import Image from 'next/image';

export default function Home() {
    return (
        <main className="min-h-screen bg-white flex flex-col items-center justify-center px-4 py-12">
            {/* Logo / Brand */}
            <div className="mb-12">
                <Image
                    src="https://yvazjgaharfutakdxhli.supabase.co/storage/v1/object/public/gssolar-landing/GSSOLAR%20LOGO2%20NO%20BACKG.png"
                    alt="GS Solar"
                    width={200}
                    height={80}
                    priority
                    className="h-16 md:h-20 w-auto"
                />
            </div>

            {/* Hero Section */}
            <div className="text-center max-w-2xl mx-auto mb-16">
                <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 leading-tight mb-6">
                    Ervaar hoe onze AI-voicebot uw{' '}
                    <span className="text-forest-600">klantcontact</span> kan verlichten.
                </h1>

                <div className="bg-sage-50 rounded-2xl p-6 md:p-8 border border-sage-100">
                    <p className="text-gray-600 text-lg mb-4">Zo werkt het:</p>
                    <ol className="text-left space-y-3 text-gray-700">
                        <li className="flex items-start gap-3">
                            <span className="flex-shrink-0 w-7 h-7 rounded-full bg-forest-100 text-forest-700 flex items-center justify-center text-sm font-semibold">
                                1
                            </span>
                            <span>Klik op de microfoon hieronder.</span>
                        </li>
                        <li className="flex items-start gap-3">
                            <span className="flex-shrink-0 w-7 h-7 rounded-full bg-forest-100 text-forest-700 flex items-center justify-center text-sm font-semibold">
                                2
                            </span>
                            <span>Geef toestemming voor de microfoon.</span>
                        </li>
                        <li className="flex items-start gap-3">
                            <span className="flex-shrink-0 w-7 h-7 rounded-full bg-forest-100 text-forest-700 flex items-center justify-center text-sm font-semibold">
                                3
                            </span>
                            <span>Start een natuurlijk gesprek over zonne-energie.</span>
                        </li>
                    </ol>
                </div>
            </div>

            {/* Voice Widget */}
            <VoiceWidget />

            {/* Footer */}
            <footer className="mt-auto pt-16 pb-6 text-center text-gray-400 text-sm">
                <p>© {new Date().getFullYear()} GS Solar. Alle rechten voorbehouden.</p>
            </footer>
        </main>
    );
}
