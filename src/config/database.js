import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';

// Load env variables
dotenv.config();

const {
  DB_HOST,
  DB_PORT,
  DB_USER,
  DB_PASSWORD,
  DB_NAME,
  NODE_ENV
} = process.env;

const isProduction = NODE_ENV === 'production';

// Initialize Sequelize
export const sequelize = new Sequelize(
  DB_NAME || 'tryout_utbk',
  DB_USER || 'postgres',
  DB_PASSWORD || 'postgres',
  {
    host: DB_HOST || 'localhost',
    port: parseInt(DB_PORT || '5432', 10),
    dialect: 'postgres',
    logging: isProduction ? false : console.log,
    define: {
      underscored: true,
      timestamps: true
    },
    dialectOptions: isProduction ? {
      ssl: {
        require: true,
        rejectUnauthorized: false
      }
    } : {}
  }
);

// Import model initializers
import initUser from '../features/auth/auth.model.js';
import initUniversityModels from '../features/university/university.model.js';
import initTryoutModels from '../features/tryout/tryout.model.js';

// Initialize models
const User = initUser(sequelize);
const { University, StudyProgram, UserUniversityTarget } = initUniversityModels(sequelize);
const { Tryout, Subtest, Passage, QuestionRule, Question, UserSubtestSession, UserAnswer } = initTryoutModels(sequelize);

// Define associations

// User <-> UserUniversityTarget
User.hasMany(UserUniversityTarget, { foreignKey: 'userId', as: 'targets' });
UserUniversityTarget.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// University <-> UserUniversityTarget
University.hasMany(UserUniversityTarget, { foreignKey: 'universityId', as: 'userTargets' });
UserUniversityTarget.belongsTo(University, { foreignKey: 'universityId', as: 'university' });

// University <-> StudyProgram
University.hasMany(StudyProgram, { foreignKey: 'universityId', as: 'studyPrograms' });
StudyProgram.belongsTo(University, { foreignKey: 'universityId', as: 'university' });

// Tryout <-> Subtest
Tryout.hasMany(Subtest, { foreignKey: 'tryoutId', as: 'subtests' });
Subtest.belongsTo(Tryout, { foreignKey: 'tryoutId', as: 'tryout' });

// Subtest <-> Question
Subtest.hasMany(Question, { foreignKey: 'subtestId', as: 'questions' });
Question.belongsTo(Subtest, { foreignKey: 'subtestId', as: 'subtest' });

// Passage <-> Question
Passage.hasMany(Question, { foreignKey: 'passageId', as: 'questions' });
Question.belongsTo(Passage, { foreignKey: 'passageId', as: 'passage' });

// QuestionRule <-> Question
QuestionRule.hasMany(Question, { foreignKey: 'ruleId', as: 'questions' });
Question.belongsTo(QuestionRule, { foreignKey: 'ruleId', as: 'rule' });

// User <-> UserSubtestSession
User.hasMany(UserSubtestSession, { foreignKey: 'userId', as: 'subtestSessions' });
UserSubtestSession.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// Subtest <-> UserSubtestSession
Subtest.hasMany(UserSubtestSession, { foreignKey: 'subtestId', as: 'userSessions' });
UserSubtestSession.belongsTo(Subtest, { foreignKey: 'subtestId', as: 'subtest' });

// User <-> UserAnswer
User.hasMany(UserAnswer, { foreignKey: 'userId', as: 'answers' });
UserAnswer.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// UserSubtestSession <-> UserAnswer
UserSubtestSession.hasMany(UserAnswer, { foreignKey: 'sessionId', as: 'answers' });
UserAnswer.belongsTo(UserSubtestSession, { foreignKey: 'sessionId', as: 'session' });

// Question <-> UserAnswer
Question.hasMany(UserAnswer, { foreignKey: 'questionId', as: 'userAnswers' });
UserAnswer.belongsTo(Question, { foreignKey: 'questionId', as: 'question' });

export const db = {
  sequelize,
  User,
  University,
  StudyProgram,
  UserUniversityTarget,
  Tryout,
  Subtest,
  Passage,
  QuestionRule,
  Question,
  UserSubtestSession,
  UserAnswer
};

export default db;
