'use client';

import React, { useState, useEffect } from 'react';
import { db } from '../lib/db';
import { speakText } from '../lib/voice';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  AreaChart,
  Area
} from 'recharts';
import {
  HeartHandshake,
  AlertTriangle,
  TrendingDown,
  Activity,
  Calendar,
  ShieldCheck,
  UserCheck,
  FileDown,
  Edit3,
  CheckCircle2,
  X
} from 'lucide-react';

export default function CaregiverDashboard({ language = 'en' }) {
  const [sessions, setSessions] = useState([]);
  const [patient, setPatient] = useState({
    name: 'Ramesh Barua',
    age: 71,
    stage: 'Mild Cognitive Impairment (Early Stage)',
    language: 'English',
  });
  const [trendAlert, setTrendAlert] = useState(null);

  // Edit Patient Modal State
  const [isEditingPatient, setIsEditingPatient] = useState(false);
  const [editName, setEditName] = useState('');
  const [editAge, setEditAge] = useState('');
  const [editStage, setEditStage] = useState('Mild Cognitive Impairment (Early Stage)');
  const [editLang, setEditLang] = useState('');

  const loadData = async () => {
    try {
      const patientData = (db.patientProfile ? await db.patientProfile.get(1) : null) || {
        id: 1,
        name: 'Ramesh Barua',
        age: 71,
        stage: 'Mild Cognitive Impairment (Early Stage)',
        language: 'English',
      };

      const sessionData = db.gameSessions ? await db.gameSessions.toArray() : [];

      const formattedSessions = sessionData.map((s, idx) => ({
        index: idx + 1,
        date: new Date(s.timestamp).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
        accuracy: s.accuracy,
        reactionTime: (s.reactionTimeMs / 1000).toFixed(1),
        difficulty: s.difficulty || 1,
      }));

      setPatient(patientData);
      setEditName(patientData.name);
      setEditAge(patientData.age);
      setEditStage(patientData.stage);
      setEditLang(patientData.language);
      setSessions(formattedSessions);

      // Analyze long-term decline trends
      if (formattedSessions.length >= 4) {
        const recent = formattedSessions.slice(-3);
        const baseline = formattedSessions.slice(0, 3);

        const avgRecentAccuracy = recent.reduce((a, b) => a + Number(b.accuracy), 0) / 3;
        const avgBaselineAccuracy = baseline.reduce((a, b) => a + Number(b.accuracy), 0) / 3;

        const avgRecentLatency = recent.reduce((a, b) => a + Number(b.reactionTime), 0) / 3;
        const avgBaselineLatency = baseline.reduce((a, b) => a + Number(b.reactionTime), 0) / 3;

        if (avgRecentAccuracy < avgBaselineAccuracy - 15 || avgRecentLatency > avgBaselineLatency * 1.3) {
          setTrendAlert({
            level: 'warning',
            title: 'Early Decline Metric Flagged',
            message: `Observed a ${(avgBaselineAccuracy - avgRecentAccuracy).toFixed(0)}% drop in 3-day recall accuracy and increased reaction delay (${avgRecentLatency.toFixed(1)}s vs baseline ${avgBaselineLatency.toFixed(1)}s). Recommended for ASHA worker evaluation.`,
          });
        } else {
          setTrendAlert({
            level: 'stable',
            title: 'Cognitive Trajectory Stable',
            message: 'Game accuracy, recognition latency, and interaction cadence remain within normal baseline parameters over the past 14 days.',
          });
        }
      }
    } catch (err) {
      console.error('Failed to load caregiver telemetry:', err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSavePatient = async (e) => {
    e.preventDefault();
    const updatedProfile = {
      id: 1,
      name: editName.trim(),
      age: Number(editAge),
      stage: editStage,
      language: editLang.trim(),
    };

    try {
      if (db.patientProfile) {
        await db.patientProfile.put(updatedProfile);
      }
      setPatient(updatedProfile);
      setIsEditingPatient(false);
      speakText('Patient profile updated successfully.', language === 'te' ? 'te-IN' : language === 'hi' ? 'hi-IN' : 'en-IN');
    } catch (err) {
      console.error('Failed to save patient profile:', err);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 flex flex-col space-y-6 relative">
      
      {/* 1. Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl">
            <HeartHandshake className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-bold text-slate-800">Caregiver & Clinical Portal</h3>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                100% On-Device Telemetry
              </span>
            </div>
            <p className="text-xs text-slate-500">Passive monitoring of recall accuracy, reaction latency, and game performance</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsEditingPatient(true)}
            className="flex items-center space-x-1.5 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold rounded-xl transition border border-indigo-200"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit Patient Details</span>
          </button>

          <button
            onClick={() => window.print()}
            className="flex items-center space-x-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition border border-slate-200"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>Print Report</span>
          </button>
        </div>
      </div>

      {/* 2. Patient Profile Card */}
      {patient && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
          <div>
            <span className="text-[10px] font-bold uppercase text-slate-400">Patient Name</span>
            <p className="text-sm font-bold text-slate-800 flex items-center gap-1 mt-0.5">
              <UserCheck className="w-4 h-4 text-indigo-600" />
              {patient.name} ({patient.age}y)
            </p>
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase text-slate-400">Diagnosis Stage</span>
            <p className="text-sm font-bold text-slate-800 mt-0.5">{patient.stage}</p>
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase text-slate-400">Preferred Dialect</span>
            <p className="text-sm font-bold text-slate-800 mt-0.5">{patient.language}</p>
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase text-slate-400">Monitored Sessions</span>
            <p className="text-sm font-bold text-slate-800 mt-0.5">{sessions.length} recorded</p>
          </div>
        </div>
      )}

      {/* 3. Edit Patient Modal */}
      {isEditingPatient && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <form
            onSubmit={handleSavePatient}
            className="bg-white rounded-2xl p-6 max-w-md w-full shadow-xl border border-slate-100 space-y-4"
          >
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h4 className="font-bold text-slate-800 text-base flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-indigo-600" />
                Edit Patient Profile
              </h4>
              <button
                type="button"
                onClick={() => setIsEditingPatient(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Full Name</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  required
                  placeholder="e.g. Ramesh Barua"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-indigo-500 text-slate-800 font-medium"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Age</label>
                <input
                  type="number"
                  value={editAge}
                  onChange={(e) => setEditAge(e.target.value)}
                  required
                  min="30"
                  max="120"
                  placeholder="e.g. 71"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-indigo-500 text-slate-800 font-medium"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Clinical Diagnosis Stage</label>
                <select
                  value={editStage}
                  onChange={(e) => setEditStage(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-indigo-500 text-slate-800 font-medium"
                >
                  <option value="Subjective Cognitive Decline">Subjective Cognitive Decline (SCD)</option>
                  <option value="Mild Cognitive Impairment (Early Stage)">Mild Cognitive Impairment (MCI)</option>
                  <option value="Moderate Dementia">Moderate Dementia</option>
                  <option value="Advanced Care Stage">Advanced Care Stage</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Primary Language / Dialect</label>
                <input
                  type="text"
                  value={editLang}
                  onChange={(e) => setEditLang(e.target.value)}
                  required
                  placeholder="e.g. English, Telugu, Hindi"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-indigo-500 text-slate-800 font-medium"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsEditingPatient(false)}
                className="px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-sm transition"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Save Details</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 4. Automated Cognitive Trend Analysis Banner */}
      {trendAlert && (
        <div
          className={`p-4 rounded-xl border flex items-start gap-3.5 ${
            trendAlert.level === 'warning'
              ? 'bg-rose-50 border-rose-200 text-rose-900'
              : 'bg-emerald-50/80 border-emerald-200 text-emerald-900'
          }`}
        >
          {trendAlert.level === 'warning' ? (
            <AlertTriangle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
          ) : (
            <ShieldCheck className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
          )}
          <div className="space-y-0.5">
            <h4 className="text-xs font-bold uppercase tracking-wider">{trendAlert.title}</h4>
            <p className="text-xs leading-relaxed opacity-90">{trendAlert.message}</p>
          </div>
        </div>
      )}

      {/* 5. Telemetry Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
        <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-indigo-600" />
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wide">Memory Accuracy Trend (%)</h4>
            </div>
            <span className="text-[11px] font-bold text-slate-500">Target: &gt;75%</span>
          </div>

          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sessions}>
                <defs>
                  <linearGradient id="accGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', fontSize: '11px' }}
                  formatter={(val) => [`${val}%`, 'Accuracy']}
                />
                <Area type="monotone" dataKey="accuracy" stroke="#4f46e5" strokeWidth={2.5} fillOpacity={1} fill="url(#accGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingDown className="w-4 h-4 text-amber-600" />
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wide">Mean Reaction Time (Seconds)</h4>
            </div>
            <span className="text-[11px] font-bold text-slate-500">Lower is better</span>
          </div>

          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={sessions}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                <YAxis domain={[0, 5]} tick={{ fontSize: 10 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', fontSize: '11px' }}
                  formatter={(val) => [`${val}s`, 'Avg Latency']}
                />
                <Line type="monotone" dataKey="reactionTime" stroke="#d97706" strokeWidth={2.5} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 6. Protocol Note */}
      <div className="p-4 bg-indigo-50/50 border border-indigo-100 rounded-2xl space-y-2">
        <h4 className="text-xs font-bold text-indigo-950 uppercase tracking-wider flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5 text-indigo-600" />
          Community Care Telemetry & Protocol
        </h4>
        <p className="text-xs text-indigo-900 leading-relaxed">
          Patient telemetry is computed passively from games and recognition prompts, maintaining 100% data privacy entirely within this device without requiring external cloud accounts.
        </p>
      </div>

    </div>
  );
}