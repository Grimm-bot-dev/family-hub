import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import { PrismaClient } from '@prisma/client';
import authRoutes from './routes/auth.js';
import familyRoutes from './routes/family.js';
import taskRoutes from './routes/tasks.js';
import calendarRoutes from './routes/calendar.js';
import streakRoutes from './routes/streaks.js';
import rewardRoutes from './routes/rewards.js';
import listRoutes from './routes/lists.js';
import mealRoutes from './routes/meals.js';
import { errorHandler } from './middleware/error.js';

export const prisma = new PrismaClient();

const app = express();

app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));
app.use(compression());
app.use(express.json());

// Health check
app.get('/health', (_, res) => res.json({ status: 'ok' }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/family', familyRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/calendar', calendarRoutes);
app.use('/api/streaks', streakRoutes);
app.use('/api/rewards', rewardRoutes);
app.use('/api/lists', listRoutes);
app.use('/api/meals', mealRoutes);

// Error handler
app.use(errorHandler);

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`FamilyHub backend running on port ${PORT}`);
});
