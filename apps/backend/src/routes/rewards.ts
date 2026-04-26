import { Router } from 'express';
import { prisma } from '../server.js';

const router = Router();

// Get rewards
router.get('/:familyId', async (req, res) => {
  const rewards = await prisma.reward.findMany({
    where: { familyId: req.params.familyId, active: true },
    orderBy: { costPoints: 'asc' },
  });
  res.json(rewards);
});

// Create reward
router.post('/', async (req, res) => {
  const { familyId, title, description, costPoints, costStars, icon, childId } = req.body;
  const reward = await prisma.reward.create({
    data: { familyId, title, description, costPoints, costStars, icon, childId },
  });
  res.json(reward);
});

// Request redemption
router.post('/:rewardId/redeem', async (req, res) => {
  const { childId } = req.body;
  const redemption = await prisma.rewardRedemption.create({
    data: { rewardId: req.params.rewardId, childId },
  });
  res.json(redemption);
});

// Approve/deny/fulfill
router.patch('/redemptions/:id', async (req, res) => {
  const { status, approvedBy } = req.body;
  const data: any = { status };
  if (status === 'APPROVED') data.approvedBy = approvedBy;
  if (status === 'FULFILLED') data.fulfilledAt = new Date();
  const redemption = await prisma.rewardRedemption.update({
    where: { id: req.params.id },
    data,
  });
  res.json(redemption);
});

export default router;
