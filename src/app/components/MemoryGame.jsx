'use client';

import React, { useState, useEffect } from 'react';
import { db } from '../lib/db';
import { speakText } from '../lib/voice';
import { Brain, RotateCcw, Trophy, Volume2, Sparkles, ArrowRight } from 'lucide-react';

const FAMILY_POOL = [
  { id: 1, name: 'Priya', role: 'Granddaughter', image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&auto=format&fit=crop&q=80' },
  { id: 2, name: 'Anil', role: 'Son', image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=300&auto=format&fit=crop&q=80' },
  { id: 3, name: 'Dr. Barua', role: 'Doctor', image: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=300&auto=format&fit=crop&q=80' },
  { id: 4, name: 'Raju', role: 'Caregiver', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80' },
];

export default function MemoryGame() {
  const [difficulty, setDifficulty] = useState(1); // 1 = 4 cards, 2 = 6 cards, 3 = 8 cards
  const [cards, setCards] = useState([]);
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState([]);
  const [startTime, setStartTime] = useState(null);
  const [reactionTimes, setReactionTimes] = useState([]);
  const [turns, setTurns] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [adaptationMessage, setAdaptationMessage] = useState('');

  const setupBoard = (currentLevel) => {
    let pairCount = 2; // Level 1 (4 cards)
    if (currentLevel === 2) pairCount = 3; // Level 2 (6 cards)
    if (currentLevel === 3) pairCount = 4; // Level 3 (8 cards)

    const selectedPool = FAMILY_POOL.slice(0, pairCount);
    const paired = [...selectedPool, ...selectedPool].map((item, index) => ({
      ...item,
      uniqueId: index,
    }));

    const shuffled = paired.sort(() => Math.random() - 0.5);
    setCards(shuffled);
    setFlipped([]);
    setMatched([]);
    setTurns(0);
    setReactionTimes([]);
    setIsCompleted(false);
    setStartTime(Date.now());
  };

  useEffect(() => {
    setupBoard(difficulty);
    speakText(`Level ${difficulty}. Find the matching family members.`);
  }, [difficulty]);

  const handleCardClick = (uniqueId) => {
    if (flipped.length === 2 || flipped.includes(uniqueId) || matched.includes(uniqueId)) {
      return;
    }

    const clickTime = Date.now();
    if (startTime) {
      setReactionTimes((prev) => [...prev, clickTime - startTime]);
    }
    setStartTime(clickTime);

    const nextFlipped = [...flipped, uniqueId];
    setFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      const nextTurns = turns + 1;
      setTurns(nextTurns);
      const [firstId, secondId] = nextFlipped;
      const firstCard = cards.find((c) => c.uniqueId === firstId);
      const secondCard = cards.find((c) => c.uniqueId === secondId);

      if (firstCard.id === secondCard.id) {
        setMatched((prev) => {
          const updated = [...prev, firstId, secondId];
          speakText(`Matched ${firstCard.name}!`);

          if (updated.length === cards.length) {
            handleGameComplete(nextTurns, [...reactionTimes, clickTime - startTime]);
          }
          return updated;
        });
        setFlipped([]);
      } else {
        setTimeout(() => {
          setFlipped([]);
        }, 1000);
      }
    }
  };

  const handleGameComplete = async (totalTurns, recordedTimes) => {
    setIsCompleted(true);

    const avgReactionTime = recordedTimes.length > 0
      ? Math.round(recordedTimes.reduce((a, b) => a + b, 0) / recordedTimes.length)
      : 1500;

    const pairCount = cards.length / 2;
    const accuracy = Math.max(40, Math.min(100, Math.round((pairCount / totalTurns) * 100)));

    try {
      await db.gameSessions.add({
        patientId: 1,
        gameType: 'Photo-Match',
        accuracy: accuracy,
        reactionTimeMs: avgReactionTime,
        difficulty: difficulty,
        timestamp: new Date().toISOString(),
      });
    } catch (err) {
      console.error('Failed to log game session:', err);
    }

    if (accuracy >= 65 && difficulty < 3) {
      setAdaptationMessage(`Great recall score (${accuracy}%)! Ready for Level ${difficulty + 1}.`);
      speakText(`Well done! You are ready for level ${difficulty + 1}.`);
    } else if (accuracy < 50 && difficulty > 1) {
      setDifficulty((prev) => prev - 1);
      setAdaptationMessage(`Adjusted to Level ${difficulty - 1} for gentler pacing.`);
      speakText('Adjusting to a gentler pace.');
    } else {
      setAdaptationMessage('Consistent cognitive performance recorded.');
      speakText('Wonderful job completing the round!');
    }
  };

  const advanceNextLevel = () => {
    if (difficulty < 3) {
      setDifficulty((prev) => prev + 1);
    } else {
      setupBoard(difficulty);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 flex flex-col items-center">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between w-full gap-3 mb-6">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl">
            <Brain className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-bold text-slate-800">Adaptive Memory Match</h3>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-700">
                Level {difficulty} ({cards.length} Cards)
              </span>
            </div>
            <p className="text-sm text-slate-500">Auto-scales based on recall speed & accuracy</p>
          </div>
        </div>

        {/* Level Controls & Reset */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
            {[1, 2, 3].map((lvl) => (
              <button
                key={lvl}
                onClick={() => setDifficulty(lvl)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                  difficulty === lvl
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-200'
                }`}
              >
                L{lvl}
              </button>
            ))}
          </div>

          <button
            onClick={() => setupBoard(difficulty)}
            className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition border border-slate-200"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Adaptive Status Banner */}
      {adaptationMessage && (
        <div className="w-full bg-indigo-50/80 border border-indigo-200 rounded-xl p-3 mb-5 flex items-center justify-between text-indigo-900 text-xs font-medium">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-600 flex-shrink-0" />
            <span>{adaptationMessage}</span>
          </div>
        </div>
      )}

      {/* Responsive Dynamic Grid */}
      <div
        className={`grid gap-3 w-full max-w-lg mb-6 ${
          difficulty === 1 ? 'grid-cols-2' : difficulty === 2 ? 'grid-cols-3' : 'grid-cols-4'
        }`}
      >
        {cards.map((card) => {
          const isFlipped = flipped.includes(card.uniqueId) || matched.includes(card.uniqueId);
          return (
            <div
              key={card.uniqueId}
              onClick={() => handleCardClick(card.uniqueId)}
              className={`h-32 rounded-2xl cursor-pointer transition-all duration-300 transform flex flex-col items-center justify-center p-2 border-2 text-center select-none ${
                isFlipped
                  ? 'bg-indigo-50 border-indigo-500 scale-100 shadow-sm'
                  : 'bg-slate-100 border-dashed border-slate-300 hover:bg-slate-200 active:scale-95'
              }`}
            >
              {isFlipped ? (
                <>
                  <img
                    src={card.image}
                    alt={card.name}
                    className="w-14 h-14 rounded-full object-cover mb-1 border border-indigo-200"
                  />
                  <span className="text-xs font-bold text-indigo-950 truncate max-w-full">{card.name}</span>
                  <span className="text-[10px] text-slate-500 truncate max-w-full">{card.role}</span>
                </>
              ) : (
                <span className="text-3xl text-slate-400">❓</span>
              )}
            </div>
          );
        })}
      </div>

      {/* Completion Banner */}
      {isCompleted && (
        <div className="w-full bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-emerald-800 mb-2">
          <div className="flex items-center space-x-3">
            <Trophy className="w-6 h-6 text-emerald-600 flex-shrink-0" />
            <div>
              <p className="font-bold text-sm">Round Completed!</p>
              <p className="text-xs text-emerald-700">Turns taken: {turns} | Score logged to Caregiver Telemetry.</p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <button
              onClick={() => speakText('Round completed.')}
              className="p-2 bg-emerald-100 hover:bg-emerald-200 rounded-lg text-emerald-700"
              title="Speak"
            >
              <Volume2 className="w-5 h-5" />
            </button>
            {difficulty < 3 && (
              <button
                onClick={advanceNextLevel}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition shadow-sm"
              >
                <span>Play Level {difficulty + 1}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}