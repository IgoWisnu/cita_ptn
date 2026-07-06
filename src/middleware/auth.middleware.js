import { auth } from '../config/firebase.js';
import db from '../config/database.js';

const { User } = db;

/**
 * Authentication middleware to verify Firebase ID Token.
 * Automatically creates a local User record if it doesn't exist yet.
 */
export async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Access token is required. Format: Bearer <token>'
      });
    }

    const token = authHeader.split('Bearer ')[1];
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Invalid bearer token format'
      });
    }

    if (!auth) {
      // Fallback for development if Firebase is not configured
      if (process.env.NODE_ENV !== 'production') {
        console.warn('⚠️ Firebase Admin not initialized. Using mockup user header.');
        const mockUid = req.headers['x-mock-uid'] || 'mock-student-uid';
        let user = await User.findByPk(mockUid);
        if (!user) {
          user = await User.create({
            id: mockUid,
            username: req.headers['x-mock-name'] || 'Mock Student',
            email: req.headers['x-mock-email'] || 'student@mock.com',
            role: req.headers['x-mock-role'] || 'student'
          });
        }
        req.user = user;
        return next();
      }
      return res.status(500).json({
        success: false,
        message: 'Authentication service is not configured'
      });
    }

    // Verify Firebase ID Token
    let decodedToken;
    try {
      decodedToken = await auth.verifyIdToken(token);
    } catch (err) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired authentication token',
        error: err.message
      });
    }

    const { uid, email, name, picture } = decodedToken;

    // Check if user exists locally, otherwise create it (Auto-registration)
    let user = await User.findByPk(uid);
    if (!user) {
      // Clean up name to username
      const username = name || email.split('@')[0];
      
      user = await User.create({
        id: uid,
        username,
        email,
        avatar_url: picture || null,
        role: 'student' // Default role
      });
      console.log(`✨ Auto-registered user in database: ${username} (${uid})`);
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
}

/**
 * Middleware to restrict access to Admin role.
 */
export function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Access denied: Administrator role required'
    });
  }
  next();
}
