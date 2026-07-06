import db from '../../config/database.js';

const {
  User,
  UserUniversityTarget,
  University,
  UserSubtestSession,
  Subtest,
  Tryout,
  Question,
  UserAnswer
} = db;

/**
 * Retrieve dashboard data for the authenticated student.
 */
export async function getDashboardData(req, res, next) {
  try {
    const userId = req.user.id;

    // 1. Get user profile details
    const user = await User.findByPk(userId, {
      attributes: ['id', 'username', 'email', 'birthdate', 'city', 'avatar_url', 'role']
    });

    // 2. Get target universities
    const targets = await UserUniversityTarget.findAll({
      where: { userId },
      include: [
        {
          model: University,
          as: 'university',
          attributes: ['id', 'name', 'indonesian_rank']
        }
      ],
      order: [['priority_number', 'ASC']]
    });

    // 3. Get tryout history and subtest sessions
    const subtestSessions = await UserSubtestSession.findAll({
      where: { userId },
      include: [
        {
          model: Subtest,
          as: 'subtest',
          attributes: ['id', 'title', 'tryoutId'],
          include: [
            {
              model: Tryout,
              as: 'tryout',
              attributes: ['id', 'title']
            }
          ]
        }
      ],
      order: [['endTime', 'DESC']]
    });

    // Calculate score details for each completed session
    const sessionHistory = [];
    let totalCompleted = 0;

    for (const session of subtestSessions) {
      if (session.status === 'completed') {
        totalCompleted++;

        // Fetch questions for this subtest
        const questions = await Question.findAll({
          where: { subtestId: session.subtest.id },
          attributes: ['id', 'correctAnswer']
        });

        // Fetch user answers
        const userAnswers = await UserAnswer.findAll({
          where: { sessionId: session.id, userId }
        });

        const answersMap = new Map(userAnswers.map(a => [a.questionId, a.answer]));
        let correctCount = 0;

        questions.forEach(q => {
          const uAns = answersMap.get(q.id);
          if (uAns === q.correctAnswer) {
            correctCount++;
          }
        });

        sessionHistory.push({
          sessionId: session.id,
          subtestTitle: session.subtest.title,
          tryoutTitle: session.subtest.tryout.title,
          startTime: session.startTime,
          endTime: session.endTime,
          totalQuestions: questions.length,
          correctAnswers: correctCount,
          score: questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0
        });
      }
    }

    res.status(200).json({
      success: true,
      data: {
        profile: user,
        targets,
        summary: {
          totalSubtestsTaken: subtestSessions.length,
          totalCompletedSubtests: totalCompleted
        },
        sessionHistory: sessionHistory.slice(0, 5) // Return last 5 recent sessions
      }
    });
  } catch (error) {
    next(error);
  }
}
