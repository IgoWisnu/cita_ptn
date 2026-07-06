import { Model, DataTypes } from 'sequelize';

export class Tryout extends Model {}
export class Subtest extends Model {}
export class Passage extends Model {}
export class QuestionRule extends Model {}
export class Question extends Model {}
export class UserSubtestSession extends Model {}
export class UserAnswer extends Model {}

export default function init(sequelize) {
  Tryout.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false
    },
    startDate: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'start_date'
    },
    endDate: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'end_date'
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
      field: 'is_active'
    }
  }, {
    sequelize,
    modelName: 'Tryout',
    tableName: 'tryouts',
    underscored: true
  });

  Subtest.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    tryoutId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'tryout_id',
      references: {
        model: 'tryouts',
        key: 'id'
      }
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false
    },
    durationMinutes: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'duration_minutes'
    },
    orderIndex: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'order_index',
      defaultValue: 0
    }
  }, {
    sequelize,
    modelName: 'Subtest',
    tableName: 'subtests',
    underscored: true
  });

  Passage.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    title: {
      type: DataTypes.STRING,
      allowNull: true
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    mediaUrl: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'media_url'
    }
  }, {
    sequelize,
    modelName: 'Passage',
    tableName: 'passages',
    underscored: true
  });

  QuestionRule.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    instruction: {
      type: DataTypes.TEXT,
      allowNull: false
    }
  }, {
    sequelize,
    modelName: 'QuestionRule',
    tableName: 'question_rules',
    underscored: true
  });

  Question.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    subtestId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'subtest_id',
      references: {
        model: 'subtests',
        key: 'id'
      }
    },
    passageId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'passage_id',
      references: {
        model: 'passages',
        key: 'id'
      }
    },
    ruleId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'rule_id',
      references: {
        model: 'question_rules',
        key: 'id'
      }
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    mediaUrl: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'media_url'
    },
    type: {
      type: DataTypes.ENUM('pilihan_ganda', 'pilihan_kompleks', 'isian_singkat'),
      allowNull: false,
      defaultValue: 'pilihan_ganda'
    },
    optionA: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'option_a'
    },
    optionB: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'option_b'
    },
    optionC: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'option_c'
    },
    optionD: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'option_d'
    },
    optionE: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'option_e'
    },
    correctAnswer: {
      type: DataTypes.TEXT,
      allowNull: false,
      field: 'correct_answer'
    }
  }, {
    sequelize,
    modelName: 'Question',
    tableName: 'questions',
    underscored: true
  });

  UserSubtestSession.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    userId: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'user_id',
      references: {
        model: 'users',
        key: 'id'
      }
    },
    subtestId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'subtest_id',
      references: {
        model: 'subtests',
        key: 'id'
      }
    },
    startTime: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'start_time'
    },
    endTime: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'end_time'
    },
    status: {
      type: DataTypes.ENUM('in_progress', 'completed'),
      allowNull: false,
      defaultValue: 'in_progress'
    }
  }, {
    sequelize,
    modelName: 'UserSubtestSession',
    tableName: 'user_subtest_sessions',
    underscored: true
  });

  UserAnswer.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    userId: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'user_id',
      references: {
        model: 'users',
        key: 'id'
      }
    },
    sessionId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'session_id',
      references: {
        model: 'user_subtest_sessions',
        key: 'id'
      }
    },
    questionId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'question_id',
      references: {
        model: 'questions',
        key: 'id'
      }
    },
    answer: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    isDoubtful: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: 'is_doubtful'
    }
  }, {
    sequelize,
    modelName: 'UserAnswer',
    tableName: 'user_answers',
    underscored: true
  });

  return { Tryout, Subtest, Passage, QuestionRule, Question, UserSubtestSession, UserAnswer };
}
