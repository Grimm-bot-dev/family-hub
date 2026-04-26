import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../server.js';

const router = Router();

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(1),
  familyName: z.string().min(1).optional(),
});

router.post('/register', async (req, res) => {
  try {
    const { email, password, name, familyName } = registerSchema.parse(req.body);
    const hashed = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: { email, password: hashed, name },
    });

    // Create family if name provided
    if (familyName) {
      const family = await prisma.family.create({
        data: { name: familyName },
      });
      await prisma.familyMember.create({
        data: {
          familyId: family.id,
          userId: user.id,
          name: name || email,
          role: 'PARENT',
        },
      });
    }

    res.json({ userId: user.id, email: user.email });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: err.errors });
    }
    if (err instanceof Error && err.message.includes('Unique')) {
      return res.status(409).json({ error: 'Email already registered' });
    }
    throw err;
  }
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !user.password) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  const valid = await bcrypt.compare(password, user.password);
  if (!valid) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  res.json({ userId: user.id, email: user.email, name: user.name });
});

export default router;
