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
    const subtestMat = await Subtest.create({
      tryoutId: tryout.id,
      title: 'Penalaran Matematika',
      durationMinutes: 10, // Short for testing
      orderIndex: 1
    });

    const subtestIndo = await Subtest.create({
      tryoutId: tryout.id,
      title: 'Literasi Bahasa Indonesia',
      durationMinutes: 15,
      orderIndex: 2
    });

    // 5. Seed Passages
    console.log('🌱 Seeding Passages...');
    const passageIndo = await Passage.create({
      title: 'Perkembangan Artificial Intelligence',
      content: 'Kecerdasan Buatan (AI) telah berkembang pesat dalam dekade terakhir. Dari sistem berbasis aturan sederhana hingga jaringan saraf dalam yang kompleks, AI kini mampu mengolah bahasa alami, mendiagnosis penyakit, dan mengemudikan kendaraan secara otonom. Namun, perkembangan ini juga memicu kekhawatiran etis terkait privasi data, potensi bias algoritma, dan masa depan tenaga kerja manusia.'
    });

    // 6. Seed Question Rules
    console.log('🌱 Seeding Question Rules...');
    const ruleStandard = await QuestionRule.create({
      name: 'Pilihan Ganda Biasa',
      instruction: 'Pilihlah salah satu jawaban yang paling tepat dari pilihan A, B, C, D, atau E.'
    });

    // 7. Seed Questions
    console.log('🌱 Seeding Questions...');
    
    // Math questions
    await Question.create({
      subtestId: subtestMat.id,
      ruleId: ruleStandard.id,
      content: 'Jika x + 3 = 7 dan 2y - 1 = 9, berapakah nilai dari x * y?',
      optionA: '12',
      optionB: '16',
      optionC: '20',
      optionD: '24',
      optionE: '30',
      correctAnswer: 'C' // x=4, y=5, 4*5 = 20
    });

    await Question.create({
      subtestId: subtestMat.id,
      ruleId: ruleStandard.id,
      content: 'Sebuah toko baju memberikan diskon sebesar 20%. Jika harga sebuah kemeja setelah diskon adalah Rp 160.000, berapakah harga asli kemeja tersebut?',
      optionA: 'Rp 180.000',
      optionB: 'Rp 200.000',
      optionC: 'Rp 220.000',
      optionD: 'Rp 240.000',
      optionE: 'Rp 250.000',
      correctAnswer: 'B' // 160.000 / 0.8 = 200.000
    });

    // Indonesian questions
    await Question.create({
      subtestId: subtestIndo.id,
      passageId: passageIndo.id,
      ruleId: ruleStandard.id,
      content: 'Berdasarkan teks di atas, apa salah satu kekhawatiran etis yang ditimbulkan dari perkembangan AI?',
      optionA: 'Kecepatan pengolahan data yang melambat',
      optionB: 'Potensi bias algoritma dan privasi data',
      optionC: 'Ketidakmampuan AI mengemudi secara otonom',
      optionD: 'Ketiadaan minat masyarakat terhadap AI',
      optionE: 'Biaya pembuatan sistem AI yang murah',
      correctAnswer: 'B'
    });

    await Question.create({
      subtestId: subtestIndo.id,
      passageId: passageIndo.id,
      ruleId: ruleStandard.id,
      content: 'Kata "otonom" dalam paragraf di atas paling tepat didefinisikan sebagai...',
      optionA: 'Menggunakan bahan bakar ramah lingkungan',
      optionB: 'Bergerak dengan bantuan operator jarak jauh',
      optionC: 'Memiliki kemampuan untuk mengontrol/bertindak sendiri',
      optionD: 'Memiliki kecepatan yang sangat tinggi',
      optionE: 'Dikendalikan sepenuhnya oleh komputer pusat',
      correctAnswer: 'C'
    });

    console.log('🎉 Seeding successfully completed!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

seed();
