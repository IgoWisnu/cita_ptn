import { Model, DataTypes } from 'sequelize';

export class University extends Model {}
export class StudyProgram extends Model {}
export class UserUniversityTarget extends Model {}

export default function init(sequelize) {
  University.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    city: {
      type: DataTypes.STRING,
      allowNull: true
    },
    type: {
      type: DataTypes.ENUM('universitas', 'institut', 'politeknik', 'lainnya'),
      allowNull: false,
      defaultValue: 'universitas'
    },
    logoUrl: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'logo_url'
    },
    indonesian_rank: {
      type: DataTypes.INTEGER,
      allowNull: true
    }
  }, {
    sequelize,
    modelName: 'University',
    tableName: 'universities',
    underscored: true
  });

  StudyProgram.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    universityId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'university_id',
      references: {
        model: 'universities',
        key: 'id'
      }
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    capacity: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    applicantCount: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'applicant_count'
    },
    passingGradeEstimate: {
      type: DataTypes.FLOAT,
      allowNull: true,
      field: 'passing_grade_estimate'
    },
    lastUpdate: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'last_update',
      comment: 'Year of data collection'
    }
  }, {
    sequelize,
    modelName: 'StudyProgram',
    tableName: 'study_programs',
    underscored: true
  });

  UserUniversityTarget.init({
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
    universityId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'university_id',
      references: {
        model: 'universities',
        key: 'id'
      }
    },
    priorityNumber: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'priority_number'
    }
  }, {
    sequelize,
    modelName: 'UserUniversityTarget',
    tableName: 'user_university_targets',
    underscored: true
  });

  return { University, StudyProgram, UserUniversityTarget };
}
