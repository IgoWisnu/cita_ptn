import { Op } from 'sequelize';
import db from '../../config/database.js';

const {
  Tryout,
  Subtest,
  Passage,
  QuestionRule,
  Question,
  UserSubtestSession,
  UserAnswer
} = db;

/**
 * List all active/available tryouts.
 */
export async function listTryouts(req, res, next) {
  try {
    const tryouts = await Tryout.findAll({
      where: {
        isActive: true,
        // Optional date range validation if needed
        // endDate: { [Op.gte]: new Date() }
      },
      include: [
        {
          model: Subtest,
          as: 'subtests',
          attributes: ['id', 'title', 'durationMinutes', 'orderIndex']
        }
      ],
      order: [
        ['startDate', 'ASC'],
        [{ model: Subtest, as: 'subtests' }, 'orderIndex', 'ASC']
      ]
    });

    res.status(200).json({
      success: true,
      data: tryouts
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Start a subtest session for a user.
 */
export async function startSubtestSession(req, res, next) {
  try {
    const { subtestId } = req.params;
    const userId = req.user.id;

    // Verify subtest exists
    const subtest = await Subtest.findByPk(subtestId);
    if (!subtest) {
      return res.status(404).json({
        success: false,
        message: 'Subtest not found'
      });
    }

    // Enforce UTBK sequential subtest taking order
    // User must finish/expire all subtests with lower orderIndex before starting this one
    const previousSubtests = await Subtest.findAll({
      where: {
        tryoutId: subtest.tryoutId,
        orderIndex: { [Op.lt]: subtest.orderIndex }
      }
    });

    for (const prev of previousSubtests) {
      const prevSession = await UserSubtestSession.findOne({
        where: { userId, subtestId: prev.id }
      });

      if (!prevSession) {
        return res.status(400).json({
          success: false,
          message: `You must complete the previous subtest "${prev.title}" before starting this one.`
        });
      }

      if (prevSession.status !== 'completed') {
        // If it's expired, update it automatically to completed
        if (new Date() > new Date(prevSession.endTime)) {
          prevSession.status = 'completed';
          await prevSession.save();
        } else {
          return res.status(400).json({
            success: false,
            message: `You must complete the previous subtest "${prev.title}" before starting this one.`
          });
        }
      }
    }

    // Check if session already exists
    let session = await UserSubtestSession.findOne({
      where: { userId, subtestId }
    });

    if (session) {
      // If session exists and is completed, user cannot restart
      if (session.status === 'completed') {
        return res.status(400).json({
          success: false,
          message: 'You have already completed this subtest session'
        });
      }
      
      // If session is expired, mark as completed
      if (new Date() > new Date(session.endTime)) {
        session.status = 'completed';
        await session.save();
        return res.status(400).json({
          success: false,
          message: 'This subtest session has expired'
        });
      }

      // Otherwise return existing session
      return res.status(200).json({
        success: true,
        message: 'Subtest session is already in progress',
        data: session
      });
    }

    // Create new session
    const startTime = new Date();
    const endTime = new Date(startTime.getTime() + subtest.durationMinutes * 60 * 1000);

    session = await UserSubtestSession.create({
      userId,
      subtestId,
      startTime,
      endTime,
      status: 'in_progress'
    });

    res.status(201).json({
      success: true,
      message: 'Subtest session started successfully',
      data: session
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Retrieve questions for a subtest.
 * Only returns questions if user has an active session.
 */
export async function getSubtestQuestions(req, res, next) {
  try {
    const { subtestId } = req.params;
    const userId = req.user.id;

    // Check if active session exists
    const session = await UserSubtestSession.findOne({
      where: { userId, subtestId }
    });

    if (!session) {
      return res.status(403).json({
        success: false,
        message: 'You must start the subtest session before viewing questions'
      });
    }

    if (session.status === 'completed') {
      return res.status(403).json({
        success: false,
        message: 'This session has been completed'
      });
    }

    // Verify time limit
    if (new Date() > new Date(session.endTime)) {
      session.status = 'completed';
      await session.save();
      return res.status(403).json({
        success: false,
        message: 'This session has expired'
      });
    }

    // Fetch questions (DO NOT return correctAnswer field for security!)
    const questions = await Question.findAll({
      where: { subtestId },
      attributes: [
        'id', 'subtestId', 'passageId', 'ruleId', 
        'content', 'mediaUrl', 
        'optionA', 'optionB', 'optionC', 'optionD', 'optionE'
      ],
      include: [
        { model: Passage, as: 'passage' },
        { model: QuestionRule, as: 'rule' }
      ],
      order: [['id', 'ASC']]
    });

    // Fetch user answers for this session
    const userAnswers = await UserAnswer.findAll({
      where: { sessionId: session.id, userId }
    });

    res.status(200).json({
      success: true,
      data: {
        session: {
          id: session.id,
          endTime: session.endTime,
          status: session.status
        },
        questions,
        userAnswers
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Submit or update user answer.
 */
export async function submitAnswer(req, res, next) {
  try {
    const { sessionId } = req.params;
    const { questionId, answer, isDoubtful } = req.body;
    const userId = req.user.id;

    // Check session
    const session = await UserSubtestSession.findByPk(sessionId);
    if (!session || session.userId !== userId) {
      return res.status(404).json({
        success: false,
        message: 'Subtest session not found'
      });
    }

    if (session.status === 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Cannot submit answer. Session is already completed.'
      });
    }

    // Verify time limit
    if (new Date() > new Date(session.endTime)) {
      session.status = 'completed';
      await session.save();
      return res.status(400).json({
        success: false,
        message: 'Cannot submit answer. Time limit has expired.'
      });
    }

    // Verify question belongs to the subtest
    const question = await Question.findByPk(questionId);
    if (!question || question.subtestId !== session.subtestId) {
      return res.status(400).json({
        success: false,
        message: 'Question does not belong to this subtest'
      });
    }

    // Validate answer choices based on question type
    if (answer) {
      if (question.type === 'pilihan_ganda') {
        if (!['A', 'B', 'C', 'D', 'E'].includes(answer)) {
          return res.status(400).json({
            success: false,
            message: 'Invalid answer choice. Must be A, B, C, D, or E'
          });
        }
      } else if (question.type === 'isian_singkat') {
        if (answer.trim().length > 255) {
          return res.status(400).json({
            success: false,
            message: 'Short answer must be under 255 characters.'
          });
        }
      } else if (question.type === 'pilihan_kompleks') {
        if (answer.length > 1000) {
          return res.status(400).json({
            success: false,
            message: 'Complex answer payload is too large.'
          });
        }
      }
    }

    // Upsert answer
    let userAnswer = await UserAnswer.findOne({
      where: { userId, sessionId, questionId }
    });

    if (userAnswer) {
      userAnswer.answer = answer || null;
      userAnswer.isDoubtful = isDoubtful !== undefined ? isDoubtful : userAnswer.isDoubtful;
      await userAnswer.save();
    } else {
      userAnswer = await UserAnswer.create({
        userId,
        sessionId,
        questionId,
        answer: answer || null,
        isDoubtful: isDoubtful || false
      });
    }

    res.status(200).json({
      success: true,
      message: 'Answer saved successfully',
      data: userAnswer
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Complete a subtest session explicitly.
 */
export async function submitSubtestSession(req, res, next) {
  try {
    const { sessionId } = req.params;
    const userId = req.user.id;

    const session = await UserSubtestSession.findByPk(sessionId);
    if (!session || session.userId !== userId) {
      return res.status(404).json({
        success: false,
        message: 'Subtest session not found'
      });
    }

    if (session.status === 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Session has already been submitted/completed'
      });
    }

    // Complete session
    session.status = 'completed';
    session.endTime = new Date(); // set actual end time to now if finished early
    await session.save();

    // Optionally calculate scoring details immediately
    // Get correct answers
    const questions = await Question.findAll({
      where: { subtestId: session.subtestId }
    });

    const userAnswers = await UserAnswer.findAll({
      where: { sessionId: session.id, userId }
    });

    let correctCount = 0;
    let unansweredCount = 0;
    let wrongCount = 0;

    const answersMap = new Map(userAnswers.map(a => [a.questionId, a.answer]));

    questions.forEach(q => {
      const uAns = answersMap.get(q.id);
      if (!uAns) {
        unansweredCount++;
      } else if (uAns === q.correctAnswer) {
        correctCount++;
      } else {
        wrongCount++;
      }
    });

    res.status(200).json({
      success: true,
      message: 'Subtest session completed successfully',
      data: {
        session,
        scoreSummary: {
          totalQuestions: questions.length,
          correct: correctCount,
          wrong: wrongCount,
          unanswered: unansweredCount,
          rawScore: correctCount // classic raw score
        }
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Retrieve review of a completed subtest session (including correct answers and explanations).
 */
export async function getSessionReview(req, res, next) {
  try {
    const { sessionId } = req.params;
    const userId = req.user.id;

    const session = await UserSubtestSession.findByPk(sessionId, {
      include: [
        {
          model: Subtest,
          as: 'subtest',
          include: [{ model: Tryout, as: 'tryout' }]
        }
      ]
    });

    if (!session || session.userId !== userId) {
      return res.status(404).json({
        success: false,
        message: 'Subtest session not found'
      });
    }

    // Force completion if session time is expired but not explicitly submitted
    if (session.status !== 'completed') {
      if (new Date() > new Date(session.endTime)) {
        session.status = 'completed';
        await session.save();
      } else {
        return res.status(403).json({
          success: false,
          message: 'Cannot view review. Session is still in progress.'
        });
      }
    }

    // Fetch questions WITH correctAnswer field
    const questions = await Question.findAll({
      where: { subtestId: session.subtestId },
      include: [
        { model: Passage, as: 'passage' },
        { model: QuestionRule, as: 'rule' }
      ],
      order: [['id', 'ASC']]
    });

    // Fetch user answers
    const userAnswers = await UserAnswer.findAll({
      where: { sessionId: session.id, userId }
    });

    res.status(200).json({
      success: true,
      data: {
        session,
        questions,
        userAnswers
      }
    });
  } catch (error) {
    next(error);
  }
}
