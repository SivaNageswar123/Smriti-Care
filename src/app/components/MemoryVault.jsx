// src/app/components/MemoryVault.jsx
'use client';

import React, { useState, useEffect, useRef } from 'react';
import { db } from '../lib/db';
import { speakText } from '../lib/voice';
import { 
  requestNotificationPermission, 
  triggerReminderNotification 
} from '../lib/notifications';
import { 
  Heart, 
  Volume2, 
  Sparkles, 
  Clock, 
  CheckCircle2, 
  Pill, 
  Utensils, 
  Plus, 
  HelpCircle,
  AlertCircle,
  Bell,
  BellRing,
  MoreVertical,
  Trash2,
  AlertTriangle,
  Mic,
  Square,
  Play
} from 'lucide-react';

const ROUTINE_REMINDERS_DATA = {
  en: [
    { 
      id: 101, 
      title: 'Morning Blood Pressure Medicine', 
      time: '08:30', 
      type: 'medicine', 
      audioPrompt: 'Time to take your morning blood pressure tablet with a glass of water.' 
    },
    { 
      id: 102, 
      title: 'Afternoon Lunch & Hydration', 
      time: '13:00', 
      type: 'meal', 
      audioPrompt: 'It is lunchtime. Please enjoy your meal and drink some warm water.' 
    },
    { 
      id: 103, 
      title: 'Evening Memory Pill', 
      time: '19:30', 
      type: 'medicine', 
      audioPrompt: 'Time for your evening pill after dinner.' 
    },
  ],
  te: [
    { 
      id: 101, 
      title: 'ఉదయం బీపీ మాత్ర', 
      time: '08:30', 
      type: 'medicine', 
      audioPrompt: 'ఉదయం బీపీ మాత్రను ఒక గ్లాసు మంచినీళ్లతో వేసుకునే సమయం అయింది.' 
    },
    { 
      id: 102, 
      title: 'మధ్యాహ్న భోజనం & మంచినీరు', 
      time: '13:00', 
      type: 'meal', 
      audioPrompt: 'మధ్యాహ్న భోజనం సమయం అయింది. దయచేసి భోజనం చేసి గోరువెచ్చని నీళ్లు తాగండి.' 
    },
    { 
      id: 103, 
      title: 'రాత్రి మెమరీ మాత్ర', 
      time: '19:30', 
      type: 'medicine', 
      audioPrompt: 'రాత్రి భోజనం తర్వాత మీ మాత్ర వేసుకునే సమయం అయింది.' 
    },
  ],
  hi: [
    { 
      id: 101, 
      title: 'सुबह की ब्लड प्रेशर की दवा', 
      time: '08:30', 
      type: 'medicine', 
      audioPrompt: 'सुबह की ब्लड प्रेशर की दवा एक गिलास पानी के साथ लेने का समय हो गया है।' 
    },
    { 
      id: 102, 
      title: 'दोपहर का भोजन और पानी', 
      time: '13:00', 
      type: 'meal', 
      audioPrompt: 'दोपहर के भोजन का समय हो गया है। कृपया भोजन करें और गुनगुना पानी पिएं।' 
    },
    { 
      id: 103, 
      title: 'रात की याददाश्त की गोली', 
      time: '19:30', 
      type: 'medicine', 
      audioPrompt: 'रात के खाने के बाद अपनी गोली लेने का समय हो गया है।' 
    },
  ]
};

const UI_TEXT = {
  en: {
    remindersTitle: 'Voice Care Reminders',
    remindersSub: 'Auto-triggers voice and alerts at scheduled times',
    testAlert: 'Test Alert',
    addReminder: 'Add Reminder',
    newReminderTitle: 'Create Scheduled Voice Reminder',
    remTitlePlaceholder: 'Reminder Title (e.g., Morning Pill)',
    remAudioPlaceholder: 'Spoken voice instruction (e.g., Drink water)',
    saveReminder: 'Save Reminder',
    cancel: 'Cancel',
    medicine: 'Medicine / Tablet',
    meal: 'Meal / Hydration',
    task: 'Daily Task / Walk',
    completed: 'Completed',
    markDone: 'Mark as Done',
    memoryBoxTitle: 'Family Memory Box & "Who Is This?"',
    memoryBoxSub: 'Record genuine family voice notes & store familiar faces',
    addPerson: 'Add Person',
    newPersonTitle: 'Add New Family Member / Prompt',
    namePlaceholder: 'Name (e.g., Rahul)',
    relationPlaceholder: 'Relation (e.g., Nephew)',
    imagePlaceholder: 'Image URL (Unsplash or local link)',
    cluePlaceholder: 'Text Clue (e.g., Rahul brings mangoes)',
    actualVoice: 'Actual Voice Note:',
    voiceRecorded: 'Voice Recorded!',
    recordVoice: 'Record Voice',
    stopRecord: 'Stop Recording',
    savePerson: 'Save Card',
    whoIsThis: 'Who is this?',
    friend: 'Friend',
    realVoiceBadge: 'Real Voice',
    recalledSuccess: 'Identity recalled correctly!',
    listenClue: 'Listen to the voice clue above.',
    confirmDelete: 'Confirm Deletion',
    confirmMsg: 'Are you sure you want to remove',
    yesRemove: 'Yes, Remove',
    allowAlerts: 'Allow Alerts',
    allowDesc: 'Enable browser notifications to receive automated voice alerts on schedule.',
    note: 'Routine audio reminders and photo recognition significantly reduce late afternoon anxiety for individuals with dementia.'
  },
  te: {
    remindersTitle: 'వాయిస్ కేర్ రిమైండర్లు',
    remindersSub: 'నిర్ణీత సమయానికి స్వయంచాలకంగా వాయిస్ & నోటిఫికేషన్ హెచ్చరికలు వస్తాయి',
    testAlert: 'టెస్ట్ అలర్ట్',
    addReminder: 'రిమైండర్ జోడించండి',
    newReminderTitle: 'కొత్త షెడ్యూల్ రిమైండర్',
    remTitlePlaceholder: 'రిమైండర్ శీర్షిక (ఉదా: ఉదయం మందు)',
    remAudioPlaceholder: 'వాయిస్ సందేశం (ఉదా: మంచినీళ్లు తాగండి)',
    saveReminder: 'రిమైండర్ భద్రపరచండి',
    cancel: 'రద్దు చేయండి',
    medicine: 'మందులు / మాత్రలు',
    meal: 'భోజనం / మంచినీరు',
    task: 'దినచర్య పని / నడక',
    completed: 'పూర్తయింది',
    markDone: 'పూర్తిగా గుర్తించండి',
    memoryBoxTitle: 'కుటుంబ మెమరీ బాక్స్ & "ఇది ఎవరు?"',
    memoryBoxSub: 'కుటుంబ సభ్యుల ఫోటోలు & నిజమైన వాయిస్ రికార్డింగ్‌లు',
    addPerson: 'వ్యక్తిని జోడించండి',
    newPersonTitle: 'కొత్త కుటుంబ సభ్యుని కార్డ్',
    namePlaceholder: 'పేరు (ఉదా: రాహుల్)',
    relationPlaceholder: 'సంబంధం (ఉదా: మనవడు)',
    imagePlaceholder: 'చిత్రం లింక్ (Image URL)',
    cluePlaceholder: 'టెక్స్ట్ క్లూ (ఉదా: రాహుల్ పండ్లు తెస్తాడు)',
    actualVoice: 'నిజమైన వాయిస్ రికార్డింగ్:',
    voiceRecorded: 'వాయిస్ రికార్డ్ అయింది!',
    recordVoice: 'వాయిస్ రికార్డ్',
    stopRecord: 'ఆపండి',
    savePerson: 'కార్డ్ భద్రపరచండి',
    whoIsThis: 'ఇది ఎవరు?',
    friend: 'స్నేహితుడు',
    realVoiceBadge: 'నిజమైన వాయిస్',
    recalledSuccess: 'గుర్తించబడింది! చాలా బాగుంది.',
    listenClue: 'పైనున్న వాయిస్ బటన్ నొక్కి వినండి.',
    confirmDelete: 'తొలగింపు నిర్ధారణ',
    confirmMsg: 'మీరు ఖచ్చితంగా తొలగించాలనుకుంటున్నారా?',
    yesRemove: 'అవును, తొలగించు',
    allowAlerts: 'నోటిఫికేషన్లు ఆన్ చేయండి',
    allowDesc: 'నిర్ణీత సమయానికి అలర్ట్‌లు పొందడానికి నోటిఫికేషన్లకు అనుమతి ఇవ్వండి.',
    note: 'రోజువారీ వాయిస్ రిమైండర్లు మరియు కుటుంబ సభ్యుల నిజమైన గొంతు వినడం మతిమరుపు ఆందోళనను తగ్గిస్తుంది.'
  },
  hi: {
    remindersTitle: 'आवाज़ केयर रिमाइंडर',
    remindersSub: 'निर्धारित समय पर स्वचालित आवाज़ और सूचनाएं प्राप्त करें',
    testAlert: 'टेस्ट अलर्ट',
    addReminder: 'रिमाइंडर जोड़ें',
    newReminderTitle: 'नया शेड्यूल रिमाइंडर',
    remTitlePlaceholder: 'रिमाइंडर शीर्षक (उदा: सुबह की दवा)',
    remAudioPlaceholder: 'आवाज़ निर्देश (उदा: गुनगुना पानी पिएं)',
    saveReminder: 'रिमाइंडर सुरक्षित करें',
    cancel: 'रद्द करें',
    medicine: 'दवा / गोली',
    meal: 'भोजन / पानी',
    task: 'दैनिक कार्य / सैर',
    completed: 'पूर्ण हुआ',
    markDone: 'पूर्ण चिह्नित करें',
    memoryBoxTitle: 'पारिवारिक स्मृति बॉक्स और "यह कौन हैं?"',
    memoryBoxSub: 'परिवार के सदस्यों की तस्वीरें और वास्तविक आवाज़ संदेश',
    addPerson: 'व्यक्ति जोड़ें',
    newPersonTitle: 'नया परिवार कार्ड जोड़ें',
    namePlaceholder: 'नाम (उदा: राहुल)',
    relationPlaceholder: 'संबंध (उदा: पोता)',
    imagePlaceholder: 'फोटो लिंक (Image URL)',
    cluePlaceholder: 'संकेत (उदा: राहुल फल लाता है)',
    actualVoice: 'वास्तविक आवाज़:',
    voiceRecorded: 'आवाज़ रिकॉर्ड हो गई!',
    recordVoice: 'आवाज़ रिकॉर्ड करें',
    stopRecord: 'रोकें',
    savePerson: 'कार्ड सुरक्षित करें',
    whoIsThis: 'यह कौन हैं?',
    friend: 'मित्र',
    realVoiceBadge: 'असली आवाज़',
    recalledSuccess: 'पहचान लिया गया! बहुत अच्छा।',
    listenClue: 'ऊपर आवाज़ बटन दबाकर सुनें।',
    confirmDelete: 'हटाने की पुष्टि करें',
    confirmMsg: 'क्या आप वाकई इसे हटाना चाहते हैं?',
    yesRemove: 'हाँ, हटाएं',
    allowAlerts: 'अलर्ट सक्षम करें',
    allowDesc: 'शेड्यूल किए गए रिमाइंडर के लिए ब्राउज़र सूचनाओं की अनुमति दें।',
    note: 'दैनिक आवाज़ रिमाइंडर और प्रियजनों की आवाज़ सुनना चिंता को कम करता है।'
  }
};

function formatDisplayTime(timeStr) {
  if (!timeStr) return '';
  const [h, m] = timeStr.split(':');
  let hours = parseInt(h, 10);
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${hours.toString().padStart(2, '0')}:${m} ${ampm}`;
}

export default function MemoryVault({ language = 'en' }) {
  const t = UI_TEXT[language] || UI_TEXT.en;
  const langCode = language === 'te' ? 'te-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';

  const [prompts, setPrompts] = useState([]);
  const [routineReminders, setRoutineReminders] = useState(
    ROUTINE_REMINDERS_DATA[language] || ROUTINE_REMINDERS_DATA.en
  );

  // Sync reminders when language is toggled to Hindi, Telugu, or English
  useEffect(() => {
    setRoutineReminders(ROUTINE_REMINDERS_DATA[language] || ROUTINE_REMINDERS_DATA.en);
  }, [language]);

  const [completedReminders, setCompletedReminders] = useState({});
  const [quizState, setQuizState] = useState({});
  const [permissionStatus, setPermissionStatus] = useState('default');
  const [notifiedMap, setNotifiedMap] = useState({});
  const [activeMenuId, setActiveMenuId] = useState(null);

  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    type: null,
    id: null,
    title: '',
  });

  const [showAddPersonForm, setShowAddPersonForm] = useState(false);
  const [showAddReminderForm, setShowAddReminderForm] = useState(false);
  
  const [newName, setNewName] = useState('');
  const [newRelation, setNewRelation] = useState('');
  const [newAudioText, setNewAudioText] = useState('');
  const [newImage, setNewImage] = useState('');

  const [isRecording, setIsRecording] = useState(false);
  const [recordedAudioBlobUrl, setRecordedAudioBlobUrl] = useState(null);
  const [recordedAudioBase64, setRecordedAudioBase64] = useState(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  const [remTitle, setRemTitle] = useState('');
  const [remTime, setRemTime] = useState('');
  const [remType, setRemType] = useState('medicine');
  const [remAudio, setRemAudio] = useState('');

  const loadPrompts = async () => {
    try {
      if (db.memoryPrompts) {
        const data = await db.memoryPrompts.toArray();
        setPrompts(data);
      }
    } catch (err) {
      console.error('Failed to load memory prompts from Dexie:', err);
    }
  };

  useEffect(() => {
    loadPrompts();
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setPermissionStatus(Notification.permission);
    }

    const handleOutsideClick = () => setActiveMenuId(null);
    window.addEventListener('click', handleOutsideClick);
    return () => window.removeEventListener('click', handleOutsideClick);
  }, []);

  const handleEnableNotifications = async () => {
    const status = await requestNotificationPermission();
    setPermissionStatus(status);
    if (status === 'granted') {
      const msg = language === 'hi'
        ? 'सूचनाएं सक्षम की गईं'
        : language === 'te'
        ? 'నోటిఫికేషన్లు ప్రారంభించబడ్డాయి'
        : 'Notifications enabled successfully.';
      triggerReminderNotification('SmritiCare', msg, msg);
    }
  };

  // Background Clock Loop
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      const current24h = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

      routineReminders.forEach((reminder) => {
        if (
          reminder.time === current24h &&
          !completedReminders[reminder.id] &&
          !notifiedMap[`${reminder.id}-${current24h}`]
        ) {
          triggerReminderNotification(
            `SmritiCare: ${reminder.title}`,
            reminder.audioPrompt,
            reminder.audioPrompt
          );

          setNotifiedMap((prev) => ({
            ...prev,
            [`${reminder.id}-${current24h}`]: true,
          }));
        }
      });
    }, 5000);

    return () => clearInterval(interval);
  }, [routineReminders, completedReminders, notifiedMap]);

  // Audio Recording
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/ogg;codecs=opus')
        ? 'audio/ogg;codecs=opus'
        : 'audio/webm';

      mediaRecorderRef.current = new MediaRecorder(stream, { mimeType });
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: mimeType });
        const blobUrl = URL.createObjectURL(audioBlob);
        setRecordedAudioBlobUrl(blobUrl);

        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = () => {
          setRecordedAudioBase64(reader.result);
        };
      };

      mediaRecorderRef.current.start(100);
      setIsRecording(true);
    } catch (err) {
      alert('Microphone access denied or not supported on this browser.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      mediaRecorderRef.current.stream.getTracks().forEach((track) => track.stop());
    }
  };

  // Play voice in matching dialect
  const handlePlayVoice = (item) => {
    if (item.audioData) {
      try {
        const audio = new Audio(item.audioData);
        audio.volume = 1.0;
        const playPromise = audio.play();
        if (playPromise !== undefined) {
          playPromise.catch(() => {
            speakText(item.audioPrompt || item.relationName, langCode);
          });
        }
      } catch (e) {
        speakText(item.audioPrompt || item.relationName, langCode);
      }
    } else {
      speakText(item.audioPrompt || item.relationName, langCode);
    }
  };

  const toggleReminder = (id, audioPrompt) => {
    const isDone = !completedReminders[id];
    setCompletedReminders((prev) => ({ ...prev, [id]: isDone }));
    if (isDone) {
      speakText(
        language === 'hi'
          ? 'कार्य पूर्ण हुआ। बहुत अच्छा।'
          : language === 'te' 
          ? 'పూర్తయింది. చాలా బాగుంది.' 
          : 'Marked as completed. Well done.', 
        langCode
      );
    } else {
      speakText(audioPrompt, langCode);
    }
  };

  const promptDelete = (e, type, id, title) => {
    e.stopPropagation();
    setActiveMenuId(null);
    setConfirmModal({
      isOpen: true,
      type,
      id,
      title,
    });
  };

  const executeDelete = async () => {
    if (confirmModal.type === 'person') {
      try {
        if (db.memoryPrompts) {
          await db.memoryPrompts.delete(confirmModal.id);
          loadPrompts();
        }
        const delMsg = language === 'hi' 
          ? `${confirmModal.title} को हटा दिया गया है` 
          : language === 'te' 
          ? `${confirmModal.title} తొలగించబడింది` 
          : `${confirmModal.title} removed`;
        speakText(delMsg, langCode);
      } catch (err) {
        console.error('Failed to delete person:', err);
      }
    } else if (confirmModal.type === 'reminder') {
      setRoutineReminders((prev) => prev.filter((r) => r.id !== confirmModal.id));
      const delMsg = language === 'hi' 
        ? `${confirmModal.title} रिमाइंडर हटा दिया गया` 
        : language === 'te' 
        ? `${confirmModal.title} తొలగించబడింది` 
        : `${confirmModal.title} removed`;
      speakText(delMsg, langCode);
    }
    setConfirmModal({ isOpen: false, type: null, id: null, title: '' });
  };

  const handleRecognizeQuiz = (id, correctName) => {
    setQuizState((prev) => ({ ...prev, [id]: 'correct' }));
    speakText(
      language === 'hi'
        ? `हाँ! यह ${correctName} हैं। बहुत बढ़िया!`
        : language === 'te'
        ? `అవును! ఇది ${correctName}. అద్భుతం!`
        : `Yes! That is ${correctName}. Great memory!`,
      langCode
    );
  };

  const handleMistakeQuiz = (id, wrongName, correctName) => {
    setQuizState((prev) => ({ ...prev, [id]: 'wrong' }));
    speakText(
      language === 'hi'
        ? `नहीं। यह ${correctName} हैं। आराम से देखिए।`
        : language === 'te'
        ? `కాదు. ఇది ${correctName}. నిదానంగా చూడండి.`
        : `Not quite. This is ${correctName}. Take your time.`,
      langCode
    );
  };

  const handleAddNewMemory = async (e) => {
    e.preventDefault();
    if (!newName || !newRelation) return;

    const newEntry = {
      relationName: `${newName} (${newRelation})`,
      imageUrl: newImage.trim() || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
      audioPrompt: newAudioText.trim() || `${newName} (${newRelation})`,
      audioData: recordedAudioBase64 || null,
      reminderTime: '10:00'
    };

    try {
      if (db.memoryPrompts) {
        await db.memoryPrompts.add(newEntry);
      }
      setNewName('');
      setNewRelation('');
      setNewAudioText('');
      setNewImage('');
      setRecordedAudioBlobUrl(null);
      setRecordedAudioBase64(null);
      setShowAddPersonForm(false);
      loadPrompts();

      const addMsg = language === 'hi' ? `${newName} को जोड़ दिया गया है` : `${newName} added`;
      speakText(addMsg, langCode);
    } catch (err) {
      console.error('Failed to add memory prompt:', err);
    }
  };

  const handleAddNewReminder = (e) => {
    e.preventDefault();
    if (!remTitle || !remTime) return;

    const newReminderItem = {
      id: Date.now(),
      title: remTitle,
      time: remTime,
      type: remType,
      audioPrompt: remAudio.trim() || `${remTitle}`
    };

    setRoutineReminders((prev) => [...prev, newReminderItem]);
    setRemTitle('');
    setRemTime('');
    setRemAudio('');
    setShowAddReminderForm(false);
    
    const saveMsg = language === 'hi' ? `${remTitle} रिमाइंडर सुरक्षित हुआ` : `${remTitle} saved`;
    speakText(saveMsg, langCode);
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 flex flex-col space-y-8 relative">
      
      {/* 1. Confirmation Modal */}
      {confirmModal.isOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-5 max-w-sm w-full shadow-xl border border-slate-100 space-y-4">
            <div className="flex items-center space-x-3 text-rose-600">
              <div className="p-2 bg-rose-50 rounded-xl">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-slate-800 text-base">{t.confirmDelete}</h4>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              {t.confirmMsg} <strong className="text-slate-900">{confirmModal.title}</strong>?
            </p>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setConfirmModal({ isOpen: false, type: null, id: null, title: '' })}
                className="px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition"
              >
                {t.cancel}
              </button>
              <button
                onClick={executeDelete}
                className="px-4 py-2 text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white rounded-xl shadow-sm transition"
              >
                {t.yesRemove}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Permission Bar */}
      {permissionStatus !== 'granted' && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 flex items-center justify-between text-amber-900">
          <div className="flex items-center space-x-2 text-xs">
            <BellRing className="w-4 h-4 text-amber-600 flex-shrink-0" />
            <span>{t.allowDesc}</span>
          </div>
          <button
            onClick={handleEnableNotifications}
            className="px-3 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold transition shadow-sm flex-shrink-0"
          >
            {t.allowAlerts}
          </button>
        </div>
      )}

      {/* 2. Voice Routine Reminders Section */}
      <section>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-amber-50 text-amber-600 rounded-xl">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-800">{t.remindersTitle}</h3>
              <p className="text-xs text-slate-500">{t.remindersSub}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                const testMsg = language === 'hi'
                  ? 'स्मृति केयर आवाज़ अलर्ट सक्रिय है और ठीक से काम कर रहा है।'
                  : language === 'te' 
                  ? 'స్మృతి కేర్ వాయిస్ అలర్ట్ విజయవంతంగా పనిచేస్తోంది.' 
                  : 'SmritiCare voice reminder alert is working perfectly.';
                speakText(testMsg, langCode);
                triggerReminderNotification('SmritiCare Alert', testMsg, testMsg);
              }}
              className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition border border-slate-200"
            >
              {t.testAlert}
            </button>
            <button
              onClick={() => setShowAddReminderForm(!showAddReminderForm)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 rounded-xl text-xs font-semibold transition"
            >
              <Plus className="w-4 h-4" />
              <span>{t.addReminder}</span>
            </button>
          </div>
        </div>

        {/* Add Reminder Form */}
        {showAddReminderForm && (
          <form onSubmit={handleAddNewReminder} className="bg-amber-50/50 border border-amber-200 rounded-xl p-4 mb-5 space-y-3">
            <h4 className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
              <Bell className="w-3.5 h-3.5 text-amber-600" />
              {t.newReminderTitle}
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                placeholder={t.remTitlePlaceholder}
                value={remTitle}
                onChange={(e) => setRemTitle(e.target.value)}
                required
                className="text-xs px-3 py-2 bg-white border border-amber-200 rounded-lg focus:outline-amber-500"
              />
              <input
                type="time"
                value={remTime}
                onChange={(e) => setRemTime(e.target.value)}
                required
                className="text-xs px-3 py-2 bg-white border border-amber-200 rounded-lg focus:outline-amber-500 text-slate-800"
              />
              <select
                value={remType}
                onChange={(e) => setRemType(e.target.value)}
                aria-label="Reminder Type"
                className="text-xs px-3 py-2 bg-white border border-amber-200 rounded-lg focus:outline-amber-500 text-slate-700"
              >
                <option value="medicine">{t.medicine}</option>
                <option value="meal">{t.meal}</option>
                <option value="task">{t.task}</option>
              </select>
              <input
                type="text"
                placeholder={t.remAudioPlaceholder}
                value={remAudio}
                onChange={(e) => setRemAudio(e.target.value)}
                className="text-xs px-3 py-2 bg-white border border-amber-200 rounded-lg focus:outline-amber-500"
              />
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowAddReminderForm(false)}
                className="px-3 py-1.5 text-xs text-slate-600 hover:bg-amber-100 rounded-lg"
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 text-xs bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded-lg shadow-sm"
              >
                {t.saveReminder}
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {routineReminders.map((item) => {
            const isCompleted = completedReminders[item.id];
            const menuKey = `reminder-${item.id}`;
            const isMenuOpen = activeMenuId === menuKey;

            return (
              <div
                key={item.id}
                className={`p-4 rounded-xl border transition flex flex-col justify-between relative ${
                  isCompleted 
                    ? 'bg-emerald-50/60 border-emerald-200 text-emerald-900' 
                    : 'bg-slate-50 border-slate-200 text-slate-800'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-700">
                      {item.type === 'medicine' ? (
                        <Pill className="w-3 h-3 text-rose-500" />
                      ) : item.type === 'meal' ? (
                        <Utensils className="w-3 h-3 text-amber-500" />
                      ) : (
                        <Bell className="w-3 h-3 text-indigo-500" />
                      )}
                      {formatDisplayTime(item.time)}
                    </span>

                    <div className="flex items-center gap-1 relative">
                      {/* Speaks aloud in selected language (Hindi / Telugu / English) */}
                      <button
                        onClick={() => speakText(item.audioPrompt, langCode)}
                        className="p-1 hover:bg-slate-200/80 rounded-lg text-indigo-600 transition"
                        title="Listen reminder"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveMenuId(isMenuOpen ? null : menuKey);
                        }}
                        className="p-1 hover:bg-slate-200/80 rounded-lg text-slate-500 hover:text-slate-800 transition"
                        title="More options"
                      >
                        <MoreVertical className="w-3.5 h-3.5" />
                      </button>

                      {isMenuOpen && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute right-0 top-7 bg-white rounded-xl shadow-lg border border-slate-200 py-1 w-36 z-20"
                        >
                          <button
                            onClick={(e) => promptDelete(e, 'reminder', item.id, item.title)}
                            className="w-full text-left px-3 py-1.5 text-xs text-rose-600 hover:bg-rose-50 flex items-center gap-2 font-medium transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>{t.yesRemove}</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <h4 className="text-sm font-bold leading-snug">{item.title}</h4>
                  <p className="text-xs text-slate-500 mt-1 italic leading-relaxed">"{item.audioPrompt}"</p>
                </div>

                <button
                  onClick={() => toggleReminder(item.id, item.audioPrompt)}
                  className={`mt-4 w-full py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                    isCompleted
                      ? 'bg-emerald-600 text-white'
                      : 'bg-white border border-slate-300 hover:bg-slate-100 text-slate-700'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{isCompleted ? t.completed : t.markDone}</span>
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Memory Box Section */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-rose-50 text-rose-600 rounded-xl">
              <Heart className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-800">{t.memoryBoxTitle}</h3>
              <p className="text-xs text-slate-500">{t.memoryBoxSub}</p>
            </div>
          </div>

          <button
            onClick={() => setShowAddPersonForm(!showAddPersonForm)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-xl text-xs font-semibold transition"
          >
            <Plus className="w-4 h-4" />
            <span>{t.addPerson}</span>
          </button>
        </div>

        {/* Add Person Form */}
        {showAddPersonForm && (
          <form onSubmit={handleAddNewMemory} className="bg-slate-50 border border-slate-200 rounded-xl p-4 mb-5 space-y-3">
            <h4 className="text-xs font-bold text-slate-700">{t.newPersonTitle}</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                placeholder={t.namePlaceholder}
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                required
                className="text-xs px-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-indigo-500"
              />
              <input
                type="text"
                placeholder={t.relationPlaceholder}
                value={newRelation}
                onChange={(e) => setNewRelation(e.target.value)}
                required
                className="text-xs px-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-indigo-500"
              />
              <input
                type="text"
                placeholder={t.imagePlaceholder}
                value={newImage}
                onChange={(e) => setNewImage(e.target.value)}
                className="text-xs px-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-indigo-500"
              />
              <input
                type="text"
                placeholder={t.cluePlaceholder}
                value={newAudioText}
                onChange={(e) => setNewAudioText(e.target.value)}
                className="text-xs px-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-indigo-500"
              />
            </div>

            {/* Microphone Live Voice Recorder */}
            <div className="p-3 bg-white rounded-xl border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-700">{t.actualVoice}</span>
                {recordedAudioBlobUrl ? (
                  <span className="text-xs text-emerald-600 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> {t.voiceRecorded}
                  </span>
                ) : (
                  <span className="text-xs text-slate-400">Optional (record real voice)</span>
                )}
              </div>

              <div className="flex items-center gap-2">
                {!isRecording ? (
                  <button
                    type="button"
                    onClick={startRecording}
                    className="flex items-center gap-1 px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg text-xs font-bold transition border border-rose-200"
                  >
                    <Mic className="w-3.5 h-3.5" />
                    <span>{t.recordVoice}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={stopRecording}
                    className="flex items-center gap-1 px-3 py-1.5 bg-rose-600 text-white rounded-lg text-xs font-bold animate-pulse"
                  >
                    <Square className="w-3.5 h-3.5 fill-current" />
                    <span>{t.stopRecord}</span>
                  </button>
                )}

                {recordedAudioBlobUrl && (
                  <button
                    type="button"
                    onClick={() => new Audio(recordedAudioBlobUrl).play()}
                    className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold transition"
                    title="Play Preview"
                  >
                    <Play className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowAddPersonForm(false)}
                className="px-3 py-1.5 text-xs text-slate-500 hover:bg-slate-200 rounded-lg"
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 text-xs bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700"
              >
                {t.savePerson}
              </button>
            </div>
          </form>
        )}

        {/* Memory Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {prompts.map((item) => {
            const rawName = item.relationName.split(' ')[0];
            const state = quizState[item.id];
            const menuKey = `person-${item.id}`;
            const isMenuOpen = activeMenuId === menuKey;

            return (
              <div
                key={item.id}
                className="border border-slate-200 rounded-2xl overflow-hidden hover:shadow-md transition bg-slate-50 flex flex-col relative"
              >
                <div className="relative h-44 w-full bg-slate-200">
                  <img
                    src={item.imageUrl}
                    alt={item.relationName}
                    className="w-full h-full object-cover"
                  />

                  {/* Top Right: Options */}
                  <div className="absolute top-2 right-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveMenuId(isMenuOpen ? null : menuKey);
                      }}
                      className="bg-black/50 hover:bg-black/75 backdrop-blur-sm text-white p-1.5 rounded-full shadow-sm transition"
                      title="Options"
                    >
                      <MoreVertical className="w-3.5 h-3.5" />
                    </button>

                    {isMenuOpen && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute right-0 top-8 bg-white rounded-xl shadow-lg border border-slate-200 py-1 w-44 z-20"
                      >
                        <button
                          onClick={(e) => promptDelete(e, 'person', item.id, item.relationName)}
                          className="w-full text-left px-3 py-2 text-xs text-rose-600 hover:bg-rose-50 flex items-center gap-2 font-medium transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>{t.yesRemove}</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Play Voice Button */}
                  <button
                    onClick={() => handlePlayVoice(item)}
                    className="absolute bottom-2 right-2 bg-black/60 hover:bg-black/80 backdrop-blur-sm text-white p-2 rounded-full shadow-sm transition"
                    title="Play Voice Note"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="p-4 flex flex-col flex-1 justify-between space-y-4">
                  <div>
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-slate-800 text-base">{item.relationName}</h4>
                      {item.audioData && (
                        <span className="text-[10px] font-bold px-2 py-0.5 bg-rose-50 text-rose-600 rounded-full border border-rose-200">
                          {t.realVoiceBadge}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 mt-1 italic leading-relaxed">
                      "{item.audioPrompt}"
                    </p>
                  </div>

                  {/* "Who Is This?" Quiz */}
                  <div className="pt-2 border-t border-slate-200">
                    <span className="text-[11px] font-bold text-indigo-700 flex items-center gap-1 mb-2">
                      <HelpCircle className="w-3.5 h-3.5" />
                      {t.whoIsThis}
                    </span>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => handleRecognizeQuiz(item.id, rawName)}
                        className={`py-1.5 px-2 rounded-lg text-xs font-semibold transition ${
                          state === 'correct'
                            ? 'bg-emerald-600 text-white'
                            : 'bg-white border border-slate-300 hover:bg-slate-100 text-slate-700'
                        }`}
                      >
                        {rawName}
                      </button>

                      <button
                        onClick={() => handleMistakeQuiz(item.id, t.friend, rawName)}
                        className={`py-1.5 px-2 rounded-lg text-xs font-semibold transition ${
                          state === 'wrong'
                            ? 'bg-rose-100 text-rose-700 border border-rose-300'
                            : 'bg-white border border-slate-300 hover:bg-slate-100 text-slate-700'
                        }`}
                      >
                        {t.friend}
                      </button>
                    </div>

                    {state === 'correct' && (
                      <p className="text-[11px] text-emerald-600 font-bold mt-2 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> {t.recalledSuccess}
                      </p>
                    )}
                    {state === 'wrong' && (
                      <p className="text-[11px] text-rose-600 font-medium mt-2 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" /> {t.listenClue}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Note Footer */}
      <div className="bg-indigo-50/70 border border-indigo-100 rounded-xl p-4 flex items-center gap-3 text-indigo-900">
        <Sparkles className="w-5 h-5 text-indigo-600 flex-shrink-0" />
        <p className="text-xs leading-relaxed">
          {t.note}
        </p>
      </div>
    </div>
  );
}