// Native Web Speech Synthesis with Indian Voice Detection (Telugu, Hindi, English)
export function speakText(text, lang = 'en-IN') {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    console.warn('Speech synthesis not supported on this device.');
    return;
  }

  window.speechSynthesis.cancel(); // Cancel any ongoing speech

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;
  utterance.rate = 0.85; // Slower, comfortable cadence for elderly patients
  utterance.pitch = 1.0;

  const voices = window.speechSynthesis.getVoices();
  const langPrefix = lang.split('-')[0].toLowerCase(); // 'te', 'hi', or 'en'

  // Match regional Indian dialect voice (Google, Microsoft, iOS)
  const matchedVoice = voices.find((v) => {
    const vLang = v.lang.replace('_', '-').toLowerCase();
    const vName = v.name.toLowerCase();
    return vLang.startsWith(langPrefix) || vName.includes(langPrefix);
  });

  if (matchedVoice) {
    utterance.voice = matchedVoice;
  }

  window.speechSynthesis.speak(utterance);
}