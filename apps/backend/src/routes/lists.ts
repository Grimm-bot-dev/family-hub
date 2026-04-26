import { Router } from 'express';
import { prisma } from '../server.js';

const router = Router();

router.get('/:familyId', async (req, res) => {
  const lists = await prisma.list.findMany({
    where: { familyId: req.params.familyId },
    include: { items: { include: { assignee: true } } },
    orderBy: { createdAt: 'asc' },
  });
  res.json(lists);
});

router.post('/', async (req, res) => {
  const { familyId, title, color, icon } = req.body;
  const list = await prisma.list.create({ data: { familyId, title, color, icon } });
  res.json(list);
});

router.post('/:listId/items', async (req, res) => {
  const { text, assignedTo, quantity } = req.body;
  const item = await prisma.listItem.create({
    data: { listId: req.params.listId, text, assignedTo, quantity },
  });
  res.json(item);
});

router.patch('/items/:id', async (req, res) => {
  const { checked, text, quantity, note } = req.body;
  const item = await prisma.listItem.update({
    where: { id: req.params.id },
    data: { checked, text, quantity, note },
  });
  res.json(item);
});

router.delete('/:listId', async (req, res) => {
  await prisma.list.delete({ where: { id: req.params.listId } });
  res.json({ deleted: true });
});

export default router;
