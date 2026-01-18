'use client';

import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, Phone, PhoneOff, Loader2 } from 'lucide-react';
import Vapi from '@vapi-ai/web';

type CallState = 'idle' | 'loading' | 'active';

export default function VoiceWidget() {
    const [callState, setCallState] = useState<CallState>('idle');
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const vapiRef = useRef<Vapi | null>(null);
    const mediaStreamRef = useRef<MediaStream | null>(null);

    const setupVapiEventHandlers = (vapi: Vapi) => {
        vapi.on('call-start', () => {
            setCallState('active');
            setError(null);
            vapi.setMuted(false);
        });

        vapi.on('call-end', () => {
            setCallState('idle');
            setIsSpeaking(false);
            if (mediaStreamRef.current) {
                mediaStreamRef.current.getTracks().forEach(track => track.stop());
                mediaStreamRef.current = null;
            }
        });

        vapi.on('speech-start', () => {
            setIsSpeaking(true);
        });

        vapi.on('speech-end', () => {
            setIsSpeaking(false);
        });

        vapi.on('error', (err: unknown) => {
            let errorMessage = 'Er is een fout opgetreden. Probeer het opnieuw.';
            if (err && typeof err === 'object') {
                const errorObj = err as { message?: string; error?: { message?: string } };
                if (errorObj.message) {
                    errorMessage = `Fout: ${errorObj.message}`;
                } else if (errorObj.error?.message) {
                    errorMessage = `Fout: ${errorObj.error.message}`;
                }
            }
            setError(errorMessage);
            setCallState('idle');
        });
    };

    const startCall = useCallback(async () => {
        const publicKey = process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY;
        const assistantId = process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID;

        if (!publicKey || !assistantId) {
            setError('Configuratie ontbreekt. Neem contact op met de beheerder.');
            return;
        }

        setCallState('loading');
        setError(null);

        try {
            // Request microphone permission first
            mediaStreamRef.current = await navigator.mediaDevices.getUserMedia({
                audio: {
                    echoCancellation: true,
                    noiseSuppression: true,
                    autoGainControl: true,
                }
            });

            const audioTrack = mediaStreamRef.current.getAudioTracks()[0];

            // Create VAPI instance with our audio source
            const dailyCallConfig = {
                alwaysIncludeMicInPermissionPrompt: true,
            };
            const dailyCallObject = {
                audioSource: audioTrack,
            };

            const vapi = new Vapi(publicKey, undefined, dailyCallConfig, dailyCallObject);
            vapiRef.current = vapi;

            setupVapiEventHandlers(vapi);
            await vapi.start(assistantId);

        } catch (err) {
            let errorMessage = 'Kon gesprek niet starten. Probeer het opnieuw.';

            if (err instanceof Error) {
                if (err.message.includes('permission') || err.name === 'NotAllowedError') {
                    errorMessage = 'Microfoon toegang geweigerd. Sta toegang toe en probeer opnieuw.';
                } else if (err.name === 'NotFoundError') {
                    errorMessage = 'Geen microfoon gevonden. Sluit een microfoon aan.';
                }
            }

            if (mediaStreamRef.current) {
                mediaStreamRef.current.getTracks().forEach(track => track.stop());
                mediaStreamRef.current = null;
            }

            setError(errorMessage);
            setCallState('idle');
        }
    }, []);

    const endCall = useCallback(() => {
        if (vapiRef.current) {
            vapiRef.current.stop();
            vapiRef.current = null;
        }
        if (mediaStreamRef.current) {
            mediaStreamRef.current.getTracks().forEach(track => track.stop());
            mediaStreamRef.current = null;
        }
        setCallState('idle');
    }, []);

    const handleClick = () => {
        if (callState === 'idle') {
            startCall();
        } else if (callState === 'active') {
            endCall();
        }
    };

    return (
        <div className="flex flex-col items-center gap-6">
            {/* The Orb */}
            <div className="relative">
                {/* Outer glow rings for active state */}
                <AnimatePresence>
                    {callState === 'active' && (
                        <>
                            <motion.div
                                className="absolute inset-0 rounded-full bg-forest-400/20"
                                initial={{ scale: 1, opacity: 0 }}
                                animate={{
                                    scale: [1, 1.5, 1.5],
                                    opacity: [0.5, 0, 0]
                                }}
                                transition={{
                                    duration: 2,
                                    repeat: Infinity,
                                    ease: "easeOut"
                                }}
                            />
                            <motion.div
                                className="absolute inset-0 rounded-full bg-forest-400/30"
                                initial={{ scale: 1, opacity: 0 }}
                                animate={{
                                    scale: [1, 1.3, 1.3],
                                    opacity: [0.6, 0, 0]
                                }}
                                transition={{
                                    duration: 2,
                                    repeat: Infinity,
                                    ease: "easeOut",
                                    delay: 0.5
                                }}
                            />
                        </>
                    )}
                </AnimatePresence>

                {/* Main Orb Button */}
                <motion.button
                    onClick={handleClick}
                    disabled={callState === 'loading'}
                    className={`
                        relative w-32 h-32 md:w-40 md:h-40 rounded-full
                        flex items-center justify-center
                        transition-colors duration-300
                        focus:outline-none focus:ring-4 focus:ring-forest-200
                        disabled:cursor-not-allowed
                        ${callState === 'active'
                            ? 'gradient-forest orb-active-shadow'
                            : 'gradient-forest orb-shadow hover:scale-105'
                        }
                    `}
                    animate={
                        callState === 'idle'
                            ? { scale: [1, 1.03, 1] }
                            : callState === 'active'
                                ? { scale: isSpeaking ? [1, 1.08, 1] : [1, 1.05, 1] }
                                : {}
                    }
                    transition={
                        callState === 'idle'
                            ? { duration: 4, repeat: Infinity, ease: "easeInOut" }
                            : callState === 'active'
                                ? { duration: isSpeaking ? 0.8 : 2, repeat: Infinity, ease: "easeInOut" }
                                : {}
                    }
                >
                    <AnimatePresence mode="wait">
                        {callState === 'idle' && (
                            <motion.div
                                key="idle"
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.8 }}
                                transition={{ duration: 0.2 }}
                            >
                                <Mic className="w-12 h-12 md:w-16 md:h-16 text-white" />
                            </motion.div>
                        )}

                        {callState === 'loading' && (
                            <motion.div
                                key="loading"
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.8 }}
                                transition={{ duration: 0.2 }}
                            >
                                <Loader2 className="w-12 h-12 md:w-16 md:h-16 text-white animate-spin" />
                            </motion.div>
                        )}

                        {callState === 'active' && (
                            <motion.div
                                key="active"
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.8 }}
                                transition={{ duration: 0.2 }}
                            >
                                <Phone className="w-12 h-12 md:w-16 md:h-16 text-white" />
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.button>
            </div>

            {/* Status Label */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={callState}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="text-center"
                >
                    {callState === 'idle' && (
                        <button
                            onClick={handleClick}
                            className="text-lg font-semibold text-forest-700 hover:text-forest-800 transition-colors"
                        >
                            Start Gesprek
                        </button>
                    )}

                    {callState === 'loading' && (
                        <p className="text-lg font-medium text-gray-500">
                            Verbinden...
                        </p>
                    )}

                    {callState === 'active' && (
                        <button
                            onClick={handleClick}
                            className="flex items-center gap-2 px-6 py-2 rounded-full bg-red-500 hover:bg-red-600 text-white font-semibold transition-colors"
                        >
                            <PhoneOff className="w-5 h-5" />
                            Beëindigen
                        </button>
                    )}
                </motion.div>
            </AnimatePresence>

            {/* Error Message */}
            <AnimatePresence>
                {error && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="max-w-sm text-center p-4 rounded-lg bg-red-50 border border-red-200"
                    >
                        <p className="text-red-600 text-sm">{error}</p>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Active call indicator */}
            {callState === 'active' && (
                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-sm text-gray-500"
                >
                    {isSpeaking ? '🎤 Luisteren...' : '💬 Praat gerust...'}
                </motion.p>
            )}
        </div>
    );
}
