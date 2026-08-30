// src/app/lib/voice.js

// Pre-warm browser voices on initial load
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  window.speechSynthesis.getVoices();
  if (window.speechSynthesis.onvoiceschanged !== undefined) {
    window.speechSynthesis.onvoiceschanged = () => {
      window.speechSynthesis.getVoices();
    };
  }
}

export function speakText(text, lang = 'en-IN') {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    console.warn('Speech synthesis not supported on this browser/device.');
    return;
  }

  // Normalize language format
  let targetLang = lang;
  if (lang === 'hi' || lang === 'hi-IN') targetLang = 'hi-IN';
  else if (lang === 'te' || lang === 'te-IN') targetLang = 'te-IN';
  else targetLang = 'en-IN';

  // Force cancel any prior speech or stuck buffers
  window.speechSynthesis.cancel();

  if (window.speechSynthesis.paused) {
    window.speechSynthesis.resume();
  }

  const playSpeech = () => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = targetLang;
    utterance.rate = 0.85; // Slightly slower, comfortable rate
    utterance.pitch = 1.0;

    const voices = window.speechSynthesis.getVoices();
    const langPrefix = targetLang.split('-')[0].toLowerCase(); // 'hi', 'te', 'en'

    if (voices.length > 0) {
      // Find matching regional voice
      const matchedVoice = voices.find((v) => {
        const vLang = v.lang.replace('_', '-').toLowerCase();
        const vName = v.name.toLowerCase();
        return vLang.startsWith(langPrefix) || vName.includes(langPrefix);
      });

      if (matchedVoice) {
        utterance.voice = matchedVoice;
      }
    }

    utterance.onerror = (e) => {
      console.warn('Speech synthesis error:', e);
    };

    window.speechSynthesis.speak(utterance);
  };

  const currentVoices = window.speechSynthesis.getVoices();
  if (currentVoices.length === 0) {
    window.speechSynthesis.onvoiceschanged = () => {
      playSpeech();
    };
  } else {
    playSpeech();
  }
}