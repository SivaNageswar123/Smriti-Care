'use client';

import React, { useState, useEffect } from 'react';
import MemoryGame from './components/MemoryGame';
import MemoryVault from './components/MemoryVault';
import CaregiverDashboard from './components/CaregiverDashboard';
import { playChime } from './lib/notifications';
import { speakText } from './lib/voice';
import { 
  Brain, 
  Heart, 
  Activity, 
  Globe, 
  Sparkles, 
  ShieldCheck, 
  ArrowRight,
  Sun
} from 'lucide-react';

const APP_META = {
  en: {
    brandName: 'SmritiCare',
    tagline: 'Preserving Memories, Guiding Daily Care with Empathy',
    subBadge: '100% Private & Offline',
    vaultTab: 'Memory Vault',
    gameTab: 'Memory Game',
    portalTab: 'Caregiver Portal',
    welcomeGreet: 'Welcome to SmritiCare',
    welcomeSub: 'Your personal memory companion and gentle daily routine assistant.',
    enterBtn: 'Enter Application',
  },
  te: {
    brandName: 'స్మృతి కేర్',
    tagline: 'జ్ఞాపకాలను కంటికి రెప్పలా కాపాడుతూ...',
    subBadge: 'ఆఫ్‌లైన్ అసిస్టెంట్',
    vaultTab: 'మెమరీ బాక్స్ & రిమైండర్లు',
    gameTab: 'మెమరీ గేమ్',
    portalTab: 'సంరక్షకుల పోర్టల్',
    welcomeGreet: 'స్మృతి కేర్‌కు స్వాగతం',
    welcomeSub: 'మీ ఆత్మీయుల జ్ఞాపకాల సంరక్షణ మరియు రోజువారీ దినచర్య సహాయకుడు.',
    enterBtn: 'ప్రారంభించండి',
  },
  hi: {
    brandName: 'स्मृति केयर',
    tagline: 'अपनों की यादों और देखभाल का सच्चा साथी',
    subBadge: 'ऑफलाइन असिस्टेंट',
    vaultTab: 'स्मृति बॉक्स और रिमाइंडर',
    gameTab: 'स्मृति खेल',
    portalTab: 'केयरगिवर पोर्टल',
    welcomeGreet: 'स्मृति केयर में आपका स्वागत है',
    welcomeSub: 'आपकी यादों का सच्चा साथी और दैनिक देखभाल सहायक।',
    enterBtn: 'ऐप शुरू करें',
  },
};

export default function Home() {
  const [activeTab, setActiveTab] = useState('vault');
  const [language, setLanguage] = useState('en');
  const [showSplash, setShowSplash] = useState(true);
  const [splashExiting, setSplashExiting] = useState(false);

  const meta = APP_META[language] || APP_META.en;

  // Handle entering app with chime & optional spoken welcome
  const handleEnterApp = () => {
    setSplashExiting(true);
    playChime();
    
    // Spoken greeting in selected dialect
    const welcomeVoiceText = language === 'te' 
      ? 'స్మృతి కేర్‌కు స్వాగతం' 
      : language === 'hi' 
      ? 'स्मृति केयर में आपका स्वागत है' 
      : 'Welcome to SmritiCare';
    
    speakText(welcomeVoiceText, language === 'te' ? 'te-IN' : language === 'hi' ? 'hi-IN' : 'en-IN');

    setTimeout(() => {
      setShowSplash(false);
    }, 600);
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-50 via-indigo-50/20 to-slate-100 text-slate-900 pb-16 font-sans">
      
      {/* 1. Animated Welcome Splash Screen Overlay */}
      {showSplash && (
        <div 
          className={`fixed inset-0 z-50 flex flex-col items-center justify-center p-6 bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-950 text-white transition-all duration-700 ${
            splashExiting ? 'opacity-0 scale-105 pointer-events-none' : 'opacity-100 scale-100'
          }`}
        >
          {/* Ambient Background Lights */}
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none animate-pulse" />
          <div className="absolute bottom-1/4 left-1/2 -translate-x-1/2 w-80 h-80 bg-rose-600/15 rounded-full blur-3xl pointer-events-none" />

          {/* Center Card */}
          <div className="relative z-10 max-w-md w-full text-center flex flex-col items-center space-y-6">
            
            {/* Glowing Animated Icon */}
            <div className="relative flex items-center justify-center">
              <div className="absolute -inset-3 bg-gradient-to-tr from-indigo-500 via-rose-500 to-amber-400 rounded-3xl blur-md opacity-70 animate-pulse" />
              <div className="relative w-24 h-24 rounded-3xl bg-gradient-to-tr from-indigo-600 via-indigo-700 to-violet-900 flex items-center justify-center text-white shadow-2xl border border-white/25">
                <Brain className="w-12 h-12 text-indigo-100" />
                <Heart className="w-6 h-6 text-rose-400 absolute -bottom-1 -right-1 fill-current drop-shadow-md" />
              </div>
            </div>

            {/* Greeting Header */}
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-indigo-200 text-xs font-semibold backdrop-blur-md">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>Empathetic Care Companion</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white drop-shadow-md">
                {meta.welcomeGreet}
              </h1>
              <p className="text-sm text-slate-300 max-w-xs mx-auto leading-relaxed font-normal">
                {meta.welcomeSub}
              </p>
            </div>

            {/* Language Switcher inside Splash */}
            <div className="flex items-center gap-2 bg-white/10 border border-white/20 px-3 py-1.5 rounded-2xl backdrop-blur-md">
              <Globe className="w-4 h-4 text-indigo-300" />
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                aria-label="Select Language"
                className="text-xs font-bold bg-transparent text-white outline-none cursor-pointer"
              >
                <option value="en" className="text-slate-900">English</option>
                <option value="te" className="text-slate-900">తెలుగు (Telugu)</option>
                <option value="hi" className="text-slate-900">हिन्दी (Hindi)</option>
              </select>
            </div>

            {/* Start Button */}
            <button
              onClick={handleEnterApp}
              className="w-full sm:w-auto px-8 py-3.5 bg-gradient-to-r from-indigo-500 via-indigo-600 to-rose-500 hover:from-indigo-600 hover:to-rose-600 text-white font-bold text-sm rounded-2xl shadow-xl shadow-indigo-950/50 flex items-center justify-center gap-2.5 transition-all duration-300 hover:scale-105 active:scale-95"
            >
              <span>{meta.enterBtn}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>100% Private, On-Device & Offline Safe</span>
            </div>
          </div>
        </div>
      )}

      {/* 2. Top Sticky Navigation Bar */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-xl border-b border-indigo-100/60 shadow-xs">
        <div className="max-w-5xl mx-auto px-4 py-3.5 sm:px-8 flex items-center justify-between">
          
          {/* Brand Logo & Slogan */}
          <div className="flex items-center space-x-3.5">
            <div className="relative flex items-center justify-center">
              <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 via-rose-500 to-amber-500 rounded-2xl blur-xs opacity-75 animate-pulse" />
              <div className="relative w-11 h-11 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-700 to-violet-800 flex items-center justify-center text-white shadow-md border border-white/20">
                <Brain className="w-5 h-5 text-indigo-100" />
                <Heart className="w-2.5 h-2.5 text-rose-300 absolute -bottom-0.5 -right-0.5 fill-current" />
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-black tracking-tight bg-gradient-to-r from-indigo-900 via-indigo-700 to-rose-600 bg-clip-text text-transparent drop-shadow-2xs">
                  {meta.brandName}
                </h1>
                <span className="hidden sm:inline-flex items-center gap-1 text-[9px] font-extrabold uppercase tracking-widest px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200/80">
                  <ShieldCheck className="w-2.5 h-2.5" />
                  {meta.subBadge}
                </span>
              </div>
              <p className="text-[11px] font-medium text-slate-500 italic flex items-center gap-1">
                <Sparkles className="w-2.5 h-2.5 text-amber-500 flex-shrink-0" />
                {meta.tagline}
              </p>
            </div>
          </div>

          {/* Language Selector */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 bg-white/90 border border-slate-200/90 hover:border-indigo-300 px-3 py-1.5 rounded-2xl shadow-xs transition">
              <Globe className="w-3.5 h-3.5 text-indigo-600 flex-shrink-0" />
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                aria-label="Select Language"
                className="text-xs font-bold bg-transparent text-slate-700 outline-none cursor-pointer"
              >
                <option value="en">English</option>
                <option value="te">తెలుగు (Telugu)</option>
                <option value="hi">हिन्दी (Hindi)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Tab Navigation Menu */}
        <div className="max-w-5xl mx-auto px-4 sm:px-8 flex items-center gap-2 mt-1 pb-2">
          <button
            onClick={() => setActiveTab('vault')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 ${
              activeTab === 'vault'
                ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-200 scale-100'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <Heart className="w-3.5 h-3.5" />
            <span>{meta.vaultTab}</span>
          </button>

          <button
            onClick={() => setActiveTab('game')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 ${
              activeTab === 'game'
                ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-200 scale-100'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <Brain className="w-3.5 h-3.5" />
            <span>{meta.gameTab}</span>
          </button>

          <button
            onClick={() => setActiveTab('dashboard')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 ${
              activeTab === 'dashboard'
                ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-200 scale-100'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>{meta.portalTab}</span>
          </button>
        </div>
      </header>

      {/* 3. Main Body */}
      <div className="max-w-5xl mx-auto p-4 sm:p-6 mt-2">
        {activeTab === 'vault' && <MemoryVault language={language} />}
        {activeTab === 'game' && <MemoryGame language={language} />}
        {activeTab === 'dashboard' && <CaregiverDashboard language={language} />}
      </div>
    </main>
  );
}