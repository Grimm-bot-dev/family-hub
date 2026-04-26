import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../server.js';

const router = Router();

const taskSchema = z.object({
  familyId: z.string(),
  title: z.string(),
  description: z.string().optional(),
  assignedChildId: z.string().optional(),
  category: z.enum(['SINGLE','DAILY_ROUTINE','WEEKLY_ROUTINE','MORNING_ROUTINE','EVENING_ROUTINE','HOMEWORK','CHORE','HABIT','SCHOOL','GENERAL']).default('GENERAL'),
  recurrenceType: z.enum(['SINGLE','DAILY','WEEKLY','SPECIFIC_WEEKDAYS','MORNING_ROUTINE','EVENING_ROUTINE']).default('SINGLE'),
  weekdays: z.array(z.number()).optional(),
  dueTime: z.string().optional(),
  points: z.number().default(0),
  stars: z.number().default(0),
  requiresParentApproval: z.boolean().default(false),
  icon: z.string().default('📋'),
  color: z.string().default('#6366f1'),
  active: z.boolean().default(true),
  streakEligible: z.boolean().default(true),
});

// Create task
router.post('/', async (req, res) => {
  const data = taskSchema.parse(req.body);
  const task = await prisma.task.create({ data });
  res.json(task);
});

// Get tasks for family
router.get('/family/:familyId', async (req, res) => {
  const tasks = await prisma.task.findMany({
    where: { familyId: req.params.familyId, active: true },
    include: { assignedChild: true },
    orderBy: { createdAt: 'desc' },
  });
  res.json(tasks);
});

// Get today's occurrences for a child
router.get('/today/:childId', async (req, res) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const occurrences = await prisma.taskOccurrence.findMany({
    where: {
      childId: req.params.childId,
      date: { gte: today, lt: tomorrow },
    },
    include: { task: true },
    orderBy: { task: { dueTime: 'asc' } },
  });
  res.json(occurrences);
});

// Complete task occurrence
router.patch('/occurrences/:id/complete', async (req, res) => {
  const occ = await prisma.taskOccurrence.findUnique({ where: { id: req.params.id } });
  if (!occ) return res.status(404).json({ error: 'Not found' });

  const updated = await prisma.taskOccurrence.update({
    where: { id: req.params.id },
    data: {
      status: 'COMPLETED',
      completedAt: new Date(),
      pointsAwarded: req.body.points || 0,
      starsAwarded: req.body.stars || 0,
    },
    include: { task: true },
  });
  res.json(updated);
});

// Parent approve
router.patch('/occurrences/:id/approve', async (req, res) => {
  const { approvedBy } = req.body;
  const occ = await prisma.taskOccurrence.update({
    where: { id: req.params.id },
    data: { status: 'APPROVED', approvedBy },
  });
  res.json(occ);
});

export default router;
