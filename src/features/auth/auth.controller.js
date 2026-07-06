import db from '../../config/database.js';
import { auth } from '../../config/firebase.js';

const { User, UserUniversityTarget, University } = db;

export async function getMe(req, res, next) {
  try {
    // req.user is already populated by requireAuth middleware
    const user = await User.findByPk(req.user.id, {
      include: [
        {
          model: UserUniversityTarget,
          as: 'targets',
          include: [
            {
              model: University,
              as: 'university',
              attributes: ['id', 'name', 'indonesian_rank']
            }
          ],
          attributes: ['id', 'priorityNumber']
        }
      ]
    });

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
}

export async function updateProfile(req, res, next) {
  try {
    const { username, birthdate, city, avatar_url } = req.body;
    
    // Basic validation
    if (username !== undefined && !username.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Username cannot be empty'
      });
    }

    const user = req.user;
    
    // Update fields if provided
    if (username !== undefined) user.username = username.trim();
    if (birthdate !== undefined) user.birthdate = birthdate || null;
    if (city !== undefined) user.city = city || null;
    if (avatar_url !== undefined) user.avatar_url = avatar_url || null;

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: user
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Handle explicit sign-in / profile sync callback.
 * Returns the authenticated database user info.
 */
export async function login(req, res, next) {
  try {
    // requireAuth has already verified token and created/retrieved req.user
    res.status(200).json({
      success: true,
      message: 'Logged in successfully',
      data: req.user
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Handle user logout by revoking Firebase refresh tokens.
 */
export async function logout(req, res, next) {
  try {
    const userId = req.user.id;

    if (auth) {
      // Revoke all refresh tokens for this user in Firebase
      await auth.revokeRefreshTokens(userId);
      console.log(`🔒 Revoked Firebase refresh tokens for user: ${userId}`);
    } else {
      console.warn('⚠️ Firebase Admin SDK not initialized; skipping Firebase token revocation.');
    }

    res.status(200).json({
      success: true,
      message: 'Logged out successfully. User session invalidated.'
    });
  } catch (error) {
    next(error);
  }
}

