// Native Web Speech Synthesis with Indian Voice Detection & Browser Fallback
export function speakText(text, lang = 'en-IN') {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    console.warn('Speech synthesis not supported on this device.');
    return;
  }

  // Force cancel any paused or pending speech queues
  window.speechSynthesis.cancel();

  // Fix: Resume if browser speech engine is paused
  if (window.speechSynthesis.paused) {
    window.speechSynthesis.resume();
  }

  const playSpeech = () => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = 0.85;
    utterance.pitch = 1.0;

    const voices = window.speechSynthesis.getVoices();
    const langPrefix = lang.split('-')[0].toLowerCase(); // 'te', 'hi', or 'en'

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
    // Wait for browser voices to load if not yet ready
    window.speechSynthesis.onvoiceschanged = () => {
      playSpeech();
    };
  } else {
    playSpeech();
  }
}