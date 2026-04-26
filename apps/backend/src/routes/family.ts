import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../server.js';

const router = Router();

// Get family details
router.get('/:familyId', async (req, res) => {
  const { familyId } = req.params;
  const family = await prisma.family.findUnique({
    where: { id: familyId },
    include: {
      members: { include: { user: true } },
    },
  });
  if (!family) return res.status(404).json({ error: 'Family not found' });
  res.json(family);
});

// Create family
router.post('/', async (req, res) => {
  const { name, userId } = req.body;
  const family = await prisma.family.create({ data: { name } });
  if (userId) {
    await prisma.familyMember.create({
      data: { familyId: family.id, userId, name: '', role: 'PARENT' },
    });
  }
  res.json(family);
});

// Add member to family
router.post('/:familyId/members', async (req, res) => {
  const { familyId } = req.params;
  const { userId, name, role } = req.body;
  const member = await prisma.familyMember.create({
    data: { familyId, userId, name, role: role || 'ADULT' },
  });
  res.json(member);
});

// Update member
router.patch('/:familyId/members/:memberId', async (req, res) => {
  const { memberId } = req.params;
  const { name, avatar, color, pin } = req.body;
  const member = await prisma.familyMember.update({
    where: { id: memberId },
    data: { name, avatar, color, pin },
  });
  res.json(member);
});

export default router;
