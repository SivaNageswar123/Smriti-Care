import Dexie from 'dexie';

export const db = new Dexie('SmritiCareDB');

db.version(1).stores({
  patientProfile: 'id, name, age, stage, language',
  gameSessions: '++id, patientId, gameType, accuracy, reactionTimeMs, difficulty, timestamp',
  memoryPrompts: '++id, relationName, imageUrl, audioPrompt, audioData, reminderTime',
  reminders: '++id, title, time, type, audioPrompt, completed'
});

export async function seedInitialData() {
  const patientCount = await db.patientProfile.count();
  if (patientCount === 0) {
    await db.patientProfile.put({
      id: 1,
      name: 'Ramesh Barua',
      age: 71,
      stage: 'Mild Cognitive Impairment (Early Stage)',
      language: 'Assamese / English',
    });
  }

  const promptCount = await db.memoryPrompts.count();
  if (promptCount === 0) {
    await db.memoryPrompts.bulkAdd([
      {
        relationName: 'Priya (Granddaughter)',
        imageUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&auto=format&fit=crop&q=80',
        audioPrompt: 'This is Priya, your granddaughter. She brings you warm tea in the morning.',
        reminderTime: '08:00',
      },
      {
        relationName: 'Anil (Son)',
        imageUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&auto=format&fit=crop&q=80',
        audioPrompt: 'This is Anil, your son. He works in Guwahati and visits every Sunday.',
        reminderTime: '13:00',
      },
      {
        relationName: 'Dr. Barua (Family Physician)',
        imageUrl: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400&auto=format&fit=crop&q=80',
        audioPrompt: 'This is Dr. Barua, your family doctor from the local PHC clinic.',
        reminderTime: '17:00',
      },
    ]);
  }

  const sessionCount = await db.gameSessions.count();
  if (sessionCount === 0) {
    await db.gameSessions.bulkAdd([
      { patientId: 1, gameType: 'Photo-Match', accuracy: 88, reactionTimeMs: 1600, difficulty: 1, timestamp: new Date(Date.now() - 86400000 * 3).toISOString() },
      { patientId: 1, gameType: 'Photo-Match', accuracy: 82, reactionTimeMs: 1800, difficulty: 1, timestamp: new Date(Date.now() - 86400000 * 2).toISOString() },
      { patientId: 1, gameType: 'Photo-Match', accuracy: 78, reactionTimeMs: 2100, difficulty: 2, timestamp: new Date(Date.now() - 86400000 * 1).toISOString() },
      { patientId: 1, gameType: 'Photo-Match', accuracy: 85, reactionTimeMs: 1750, difficulty: 2, timestamp: new Date().toISOString() },
    ]);
  }
}