
export interface TTSVoice {
    name: string;
    lang: string;
    localService: boolean; // browser based
    voiceURI: string;
}

export const getBrowserVoices = (): Promise<TTSVoice[]> => {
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

export const stopTTS = () => {
    window.speechSynthesis.cancel();
};

export const speakTTS = (text: string, lang: string, voiceURI?: string): Promise<void> => {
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
