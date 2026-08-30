import { speakText } from './voice';

// 1. Explicitly request notification permission
export async function requestNotificationPermission() {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  try {
    const status = await Notification.requestPermission();
    return status;
  } catch (e) {
    return 'denied';
  }
}

// 2. Play a gentle alert beep using Web Audio API
export function playChime() {
  if (typeof window === 'undefined') return;
  try {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5 note
    gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.8);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.8);
  } catch (err) {
    console.warn('Audio chime blocked:', err);
  }
}

// 3. Trigger Notification + Sound + Speech
export function triggerReminderNotification(title, body, audioPrompt) {
  playChime();

  if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
    try {
      new Notification(title, {
        body: body,
        icon: 'https://cdn-icons-png.flaticon.com/512/883/883360.png',
        silent: false,
      });
    } catch (e) {
      console.warn('Notification popup blocked:', e);
    }
  }

  if (audioPrompt) {
    // Slight delay so the chime finishes before speech starts
    setTimeout(() => {
      speakText(audioPrompt);
    }, 400);
  }
}