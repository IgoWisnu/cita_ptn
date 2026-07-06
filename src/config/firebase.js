import admin from 'firebase-admin';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH || 'citaptn-firebase-service.json';
const absolutePath = path.resolve(serviceAccountPath);

let firebaseAdmin = null;

try {
  if (fs.existsSync(absolutePath)) {
    const serviceAccount = JSON.parse(fs.readFileSync(absolutePath, 'utf8'));
    
    firebaseAdmin = admin.initializeApp({
      credential: admin.credential.cert(serviceAccount)
    });
    
    console.log('🔥 Firebase Admin SDK initialized successfully.');
  } else {
    console.warn(`⚠️ Warning: Firebase service account file not found at ${absolutePath}. Auth middleware may fail.`);
  }
} catch (error) {
  console.error('❌ Error initializing Firebase Admin SDK:', error.message);
}

export const auth = firebaseAdmin ? firebaseAdmin.auth() : null;
export default firebaseAdmin;
