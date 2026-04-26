import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../server.js';

const router = Router();

// Get streak pauses
router.get('/pauses/:familyId', async (req, res) => {
  const pauses = await prisma.streakPause.findMany({
    where: { familyId: req.params.familyId },
    orderBy: { startsOn: 'desc' },
  });
  res.json(pauses);
});

// Create streak pause
router.post('/pauses', async (req, res) => {
  const { familyId, childId, startsOn, endsOn, reason, appliesTo, createdBy } = req.body;
  const pause = await prisma.streakPause.create({
    data: {
      familyId,
      childId,
      startsOn: new Date(startsOn),
      endsOn: new Date(endsOn),
      reason: reason || 'CUSTOM',
      appliesTo: appliesTo || 'ALL_STREAKS',
      createdBy,
    },
  });
  res.json(pause);
});

// Get child's progress
router.get('/progress/:childId', async (req, res) => {
  let progress = await prisma.childProgress.findUnique({
    where: { childId: req.params.childId },
  });
  if (!progress) {
    progress = await prisma.childProgress.create({
      data: { childId: req.params.childId },
    });
  }
  res.json(progress);
});

// Recalculate streak for child
router.post('/recalc/:childId', async (req, res) => {
  const { childId } = req.params;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Check for active pause
  const pause = await prisma.streakPause.findFirst({
    where: {
      childId,
      startsOn: { lte: today },
      endsOn: { gte: today },
    },
  });

  if (pause) {
    return res.json({ streakDays: 0, paused: true, reason: pause.reason });
  }

  // Count streak: consecutive days with completed tasks
  let streakDays = 0;
  let checkDate = new Date(today);

  while (true) {
    const occurrences = await prisma.taskOccurrence.findMany({
      where: {
        childId,
        date: checkDate,
        status: { in: ['COMPLETED', 'APPROVED'] },
      },
    });
    if (occurrences.length === 0) break;
    checkDate.setDate(checkDate.getDate() - 1);
    streakDays++;
    if (streakDays > 365) break; // safety
  }

  const progress = await prisma.childProgress.update({
    where: { childId },
    data: { streakDays },
  });

  res.json(progress);
});

export default router;
