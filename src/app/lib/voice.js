// Native Web Speech Synthesis with Indian Voice Detection
export function speakText(text, lang = 'en-IN') {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    console.warn('Speech synthesis not supported on this device.');
    return;
  }

  window.speechSynthesis.cancel(); // Stop any previous speech

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;
  utterance.rate = 0.85; // Slower, comfortable pace for seniors
  utterance.pitch = 1.0;

  const voices = window.speechSynthesis.getVoices();

  // Find exact language match (e.g., Hindi: hi-IN, hi_IN, or Google हिन्दी)
  const langPrefix = lang.split('-')[0].toLowerCase(); // 'hi', 'te', or 'en'
  
  const matchedVoice = voices.find((v) => {
    const vLang = v.lang.replace('_', '-').toLowerCase();
    return vLang.startsWith(langPrefix) || v.name.toLowerCase().includes(langPrefix);
  });

  if (matchedVoice) {
    utterance.voice = matchedVoice;
  }

  window.speechSynthesis.speak(utterance);
}