import app from './app.js';
import { sequelize } from './config/database.js';
import dotenv from 'dotenv';

dotenv.config();

const PORT = process.env.PORT || 3000;

async function startServer() {
  try {
    // 1. Verify DB Connection
    console.log('🔄 Connecting to PostgreSQL database...');
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully.');

    // 2. Auto-sync database models in development mode
    if (process.env.NODE_ENV !== 'production') {
      console.log('🔄 Syncing database models...');
      // Use alter: true in dev to safely match schema changes without erasing data
      await sequelize.sync({ alter: true });
      console.log('✅ Database models synchronized.');
    }

    // 3. Start listening
    const server = app.listen(PORT, () => {
      console.log(`🚀 Server is running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
    });

    // Graceful shutdown handling
    const gracefulShutdown = async () => {
      console.log('\n🛑 Shutdown signal received. Closing HTTP server...');
      server.close(async () => {
        console.log('HTTP server closed.');
        try {
          await sequelize.close();
          console.log('Database connection closed.');
          process.exit(0);
        } catch (err) {
          console.error('Error during database shutdown:', err);
          process.exit(1);
        }
      });
    };

    process.on('SIGTERM', gracefulShutdown);
    process.on('SIGINT', gracefulShutdown);

  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
}

startServer();
