import db from '../../config/database.js';

const { University, StudyProgram, UserUniversityTarget } = db;

/**
 * Retrieve all universities.
 */
export async function getAllUniversities(req, res, next) {
  try {
    const universities = await University.findAll({
      order: [['indonesian_rank', 'ASC'], ['name', 'ASC']]
    });

    res.status(200).json({
      success: true,
      data: universities
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Retrieve study programs for a specific university.
 */
export async function getUniversityStudyPrograms(req, res, next) {
  try {
    const { universityId } = req.params;

    const studyPrograms = await StudyProgram.findAll({
      where: { universityId },
      order: [['name', 'ASC']]
    });

    res.status(200).json({
      success: true,
      data: studyPrograms
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Update user's university targets (priorities).
 * Expects an array: [ { universityId: Number, priorityNumber: Number }, ... ]
 */
export async function updateUserTargets(req, res, next) {
  try {
    const targets = req.body; // Array of targets
    const userId = req.user.id;

    if (!Array.isArray(targets)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid request body. Expected an array of targets.'
      });
    }

    // Validate targets
    for (const target of targets) {
      if (!target.universityId || !target.priorityNumber) {
        return res.status(400).json({
          success: false,
          message: 'Each target must include universityId and priorityNumber'
        });
      }
      
      const uni = await University.findByPk(target.universityId);
      if (!uni) {
        return res.status(404).json({
          success: false,
          message: `University with ID ${target.universityId} not found`
        });
      }
    }

    // Wrap in transaction to avoid partial updates
    await db.sequelize.transaction(async (t) => {
      // Clear existing targets
      await UserUniversityTarget.destroy({
        where: { userId },
        transaction: t
      });

      // Insert new targets
      if (targets.length > 0) {
        const recordsToInsert = targets.map((t, idx) => ({
          userId,
          universityId: t.universityId,
          priorityNumber: t.priorityNumber || (idx + 1)
        }));
        await UserUniversityTarget.bulkCreate(recordsToInsert, { transaction: t });
      }
    });

    // Fetch updated targets
    const updatedTargets = await UserUniversityTarget.findAll({
      where: { userId },
      include: [{ model: University, as: 'university' }],
      order: [['priority_number', 'ASC']]
    });

    res.status(200).json({
      success: true,
      message: 'University targets updated successfully',
      data: updatedTargets
    });
  } catch (error) {
    next(error);
  }
}
