import fs from 'fs';
import path from 'path';
import { Op } from 'sequelize';
import db, { sequelize } from '../config/database.js';

const {
  University,
  StudyProgram,
  Tryout,
  Subtest,
  Passage,
  QuestionRule,
  Question
} = db;

async function seed() {
  try {
    console.log('🔄 Re-syncing database for seeding...');
    await sequelize.sync({ force: true });
    console.log('✅ Database reset complete.');

    // 1. Seed Universities
    console.log('🌱 Seeding Universities from JSON...');
    const universitiesJsonPath = path.resolve('src/data/universities.json');
    const universitiesData = JSON.parse(fs.readFileSync(universitiesJsonPath, 'utf8'));
    
    // Inject ranks and custom logos for top 3
    const universitiesWithRank = universitiesData.map(uni => {
      if (uni.name.includes('Universitas Indonesia')) {
        return { ...uni, indonesian_rank: 1, logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/0/0f/Lambang_Universitas_Indonesia.png' };
      }
      if (uni.name.includes('Institut Teknologi Bandung')) {
        return { ...uni, indonesian_rank: 2, logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/a/ae/Logo_ITB.png' };
      }
      if (uni.name.includes('Universitas Gadjah Mada')) {
        return { ...uni, indonesian_rank: 3, logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/3/3a/Logo_UGM.png' };
      }
      return uni;
    });

    await University.bulkCreate(universitiesWithRank);
    console.log(`✅ Loaded and seeded ${universitiesWithRank.length} universities.`);

    // Retrieve all seeded universities to construct a name-to-id mapping
    const allUnis = await University.findAll();
    const uniMap = new Map(allUnis.map(u => [u.name, u.id]));

    // 2. Seed Study Programs
    console.log('🌱 Seeding Study Programs from JSON...');
    const prodiJsonPath = path.resolve('src/data/study_programs.json');
    const prodiData = JSON.parse(fs.readFileSync(prodiJsonPath, 'utf8'));

    const studyProgramsToInsert = prodiData.map(p => {
      const universityId = uniMap.get(p.universityName);
      return {
        universityId,
        name: p.name,
        capacity: p.capacity,
        applicantCount: p.applicantCount,
        passingGradeEstimate: p.passingGradeEstimate,
        lastUpdate: p.lastUpdate
      };
    }).filter(p => p.universityId !== undefined); // safety check

    await StudyProgram.bulkCreate(studyProgramsToInsert);
    console.log(`✅ Loaded and seeded ${studyProgramsToInsert.length} study programs.`);

    // 3. Seed Tryout
    console.log('🌱 Seeding Tryout...');
    const tryout = await Tryout.create({
      title: 'UTBK-SNBT TKA Nasional 2026',
      startDate: new Date(),
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
      isActive: true
    });

    // 4. Seed Subtests
    console.log('🌱 Seeding Subtests...');
    const subtestsData = [
      { title: 'Penalaran Umum', durationMinutes: 30, orderIndex: 1 },
      { title: 'Pengetahuan dan Pemahaman Umum', durationMinutes: 15, orderIndex: 2 },
      { title: 'Pemahaman Bacaan dan Menulis', durationMinutes: 25, orderIndex: 3 },
      { title: 'Pengetahuan Kuantitatif', durationMinutes: 20, orderIndex: 4 },
      { title: 'Literasi dalam Bahasa Indonesia', durationMinutes: 45, orderIndex: 5 },
      { title: 'Literasi dalam Bahasa Inggris', durationMinutes: 30, orderIndex: 6 },
      { title: 'Penalaran Matematika', durationMinutes: 30, orderIndex: 7 }
    ];

    const subtests = [];
    for (const sub of subtestsData) {
      const s = await Subtest.create({
        tryoutId: tryout.id,
        title: sub.title,
        durationMinutes: sub.durationMinutes,
        orderIndex: sub.orderIndex
      });
      subtests.push(s);
    }
    const subtestMap = new Map(subtests.map(s => [s.title, s.id]));

    // 5. Seed Passages & Question Rules dynamically from questions.json
    console.log('🌱 Loading and Seeding Questions from JSON...');
    const questionsJsonPath = path.resolve('src/data/questions.json');
    const questionsData = JSON.parse(fs.readFileSync(questionsJsonPath, 'utf8'));

    const passagesCache = new Map();
    const rulesCache = new Map();

    const ruleInstructions = {
      'Pilihan Ganda Biasa': 'Pilihlah salah satu jawaban yang paling tepat dari pilihan A, B, C, D, atau E.',
      'Pilihan Ganda Kompleks': 'Tentukan apakah setiap pernyataan berikut Benar (B) atau Salah (S) berdasarkan teks.',
      'Isian Singkat': 'Jawablah dengan mengisi nilai numerik akhir saja (tanpa satuan).'
    };

    for (const qData of questionsData) {
      let passageId = null;
      let ruleId = null;

      // Resolve Passage
      if (qData.passageTitle) {
        if (passagesCache.has(qData.passageTitle)) {
          passageId = passagesCache.get(qData.passageTitle);
        } else {
          const passage = await Passage.create({
            title: qData.passageTitle,
            content: qData.passageContent
          });
          passageId = passage.id;
          passagesCache.set(qData.passageTitle, passageId);
        }
      }

      // Resolve Question Rule
      if (qData.ruleName) {
        if (rulesCache.has(qData.ruleName)) {
          ruleId = rulesCache.get(qData.ruleName);
        } else {
          const instruction = ruleInstructions[qData.ruleName] || 'Pilihlah jawaban yang paling tepat.';
          const rule = await QuestionRule.create({
            name: qData.ruleName,
            instruction
          });
          ruleId = rule.id;
          rulesCache.set(qData.ruleName, ruleId);
        }
      }

      // Resolve Subtest ID
      const subtestId = subtestMap.get(qData.subtestTitle);
      if (!subtestId) {
        console.warn(`⚠️ Warning: Subtest titled "${qData.subtestTitle}" not found in map.`);
        continue;
      }

      // Create Question
      await Question.create({
        subtestId,
        passageId,
        ruleId,
        type: qData.type,
        content: qData.content,
        optionA: qData.optionA,
        optionB: qData.optionB,
        optionC: qData.optionC,
        optionD: qData.optionD,
        optionE: qData.optionE,
        correctAnswer: qData.correctAnswer
      });
    }

    console.log(`✅ Loaded and seeded ${questionsData.length} tryout questions.`);

    console.log('🎉 Seeding successfully completed!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

seed();
