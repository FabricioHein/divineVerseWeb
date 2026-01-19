
import { Capacitor } from '@capacitor/core';
import { TextToSpeech } from '@capacitor-community/text-to-speech';

export interface TTSVoice {
    name: string;
    lang: string;
    localService: boolean; // browser based
    voiceURI: string;
}

export const getBrowserVoices = async (): Promise<TTSVoice[]> => {
    if (Capacitor.isNativePlatform()) {
        try {
            const { languages } = await TextToSpeech.getSupportedLanguages();
            // The plugin returns a list of language codes. We map them to our Voice structure.
            return languages.map(l => ({
                name: l, // Native voices usually don't have human readable names exposed easily via this method, use code
                lang: l,
                localService: true,
                voiceURI: l
            }));
        } catch (e) {
            console.warn("Native TTS getSupportedLanguages failed", e);
            return [];
        }
    }

    return new Promise((resolve) => {
        const voices = window.speechSynthesis.getVoices();
        if (voices.length > 0) {
            resolve(voices.map(v => ({
                name: v.name,
                lang: v.lang,
                localService: v.localService,
                voiceURI: v.voiceURI
            })));
            return;
        }

        // Wait for voices to load
        window.speechSynthesis.onvoiceschanged = () => {
            const vs = window.speechSynthesis.getVoices();
            resolve(vs.map(v => ({
                name: v.name,
                lang: v.lang,
                localService: v.localService,
                voiceURI: v.voiceURI
            })));
        };
    });
};

export const stopTTS = async () => {
    if (Capacitor.isNativePlatform()) {
        await TextToSpeech.stop();
    } else {
        window.speechSynthesis.cancel();
    }
};

export const speakTTS = async (text: string, lang: string, voiceURI?: string): Promise<void> => {
    if (Capacitor.isNativePlatform()) {
        await TextToSpeech.stop();
        // The plugin uses 'lang' to select the best voice. voiceURI might not map directly to native voice drivers easily.
        // We prioritize language.
        await TextToSpeech.speak({
            text,
            lang,
            rate: 1.0,
            pitch: 1.0,
            volume: 1.0,
            category: 'ambient',
        });
        return;
    }

    return new Promise((resolve, reject) => {
        // Cancel previous
        window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = lang;

        // Find voice if specified
        if (voiceURI) {
            const voices = window.speechSynthesis.getVoices();
            const selected = voices.find(v => v.voiceURI === voiceURI || v.name === voiceURI);
            if (selected) {
                utterance.voice = selected;
            }
        }

        utterance.onend = () => {
            resolve();
        };

        utterance.onerror = (e) => {
            console.error("TTS Error", e);
            reject(e);
        };

        window.speechSynthesis.speak(utterance);
    });
};
