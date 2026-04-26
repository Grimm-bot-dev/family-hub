import { Router } from 'express';
import { prisma } from '../server.js';

const router = Router();

router.get('/:familyId/meals', async (req, res) => {
  const meals = await prisma.meal.findMany({ where: { familyId: req.params.familyId } });
  res.json(meals);
});

router.post('/:familyId/meals', async (req, res) => {
  const { familyId } = req.params;
  const { name, ingredients, tags, favorite } = req.body;
  const meal = await prisma.meal.create({ data: { familyId, name, ingredients, tags, favorite } });
  res.json(meal);
});

router.get('/:familyId/plan', async (req, res) => {
  const { familyId } = req.params;
  const { from, to } = req.query;
  const plans = await prisma.mealPlan.findMany({
    where: {
      familyId,
      date: { gte: from ? new Date(from as string) : undefined },
      date: { lte: to ? new Date(to as string) : undefined },
    },
    include: { meal: true },
    orderBy: { date: 'asc' },
  });
  res.json(plans);
});

router.post('/plan', async (req, res) => {
  const { familyId, date, mealType, mealId, notes } = req.body;
  const plan = await prisma.mealPlan.create({
    data: { familyId, date: new Date(date), mealType, mealId, notes },
  });
  res.json(plan);
});

export default router;
