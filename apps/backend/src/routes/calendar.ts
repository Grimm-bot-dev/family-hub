import { Router } from 'express';
import { google } from 'googleapis';
import { prisma } from '../server.js';

const router = Router();

const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  process.env.NEXTAUTH_URL + '/api/auth/callback/google'
);

// Initiate Google OAuth
router.get('/google/auth-url', (req, res) => {
  const url = oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: ['https://www.googleapis.com/auth/calendar.readonly', 'https://www.googleapis.com/auth/calendar.events'],
    prompt: 'consent',
  });
  res.json({ url });
});

// Exchange code for tokens
router.post('/google/callback', async (req, res) => {
  const { code, userId, familyId } = req.body;
  const { tokens } = await oauth2Client.getToken(code);

  const calendar = google.calendar({ version: 'v3', auth: oauth2Client });
  const calendarList = await calendar.calendarList.list();

  // Store connection
  const connection = await prisma.calendarConnection.create({
    data: {
      familyId,
      userId,
      email: tokens.scope || '',
      accessToken: tokens.access_token || '',
      refreshToken: tokens.refresh_token || '',
      tokenExpiry: new Date(tokens.expiry_date || Date.now() + 3600000),
    },
  });

  // Store calendars
  if (calendarList.data.items) {
    for (const cal of calendarList.data.items) {
      if (cal.id && cal.summary) {
        await prisma.externalCalendar.create({
          data: {
            connectionId: connection.id,
            providerCalendarId: cal.id,
            name: cal.summary,
            color: cal.backgroundColor || '#6366f1',
            readOnly: true,
          },
        });
      }
    }
  }

  res.json({ connectionId: connection.id });
});

// Sync events from Google
router.post('/google/sync/:connectionId', async (req, res) => {
  const connection = await prisma.calendarConnection.findUnique({
    where: { id: req.params.connectionId },
    include: { externalCalendars: true },
  });
  if (!connection) return res.status(404).json({ error: 'Connection not found' });

  oauth2Client.setCredentials({
    access_token: connection.accessToken,
    refresh_token: connection.refreshToken,
  });

  const calendar = google.calendar({ version: 'v3', auth: oauth2Client });

  for (const extCal of connection.externalCalendars) {
    if (!extCal.selected) continue;
    const events = await calendar.events.list({
      calendarId: extCal.providerCalendarId,
      timeMin: new Date().toISOString(),
      maxResults: 250,
      singleEvents: true,
      orderBy: 'startTime',
    });

    if (events.data.items) {
      for (const ev of events.data.items) {
        if (!ev.id || !ev.summary) continue;
        await prisma.calendarEvent.upsert({
          where: { externalEventId: ev.id },
          create: {
            familyId: connection.familyId,
            source: 'GOOGLE',
            externalEventId: ev.id,
            externalCalendarId: extCal.id,
            title: ev.summary,
            description: ev.description || undefined,
            startsAt: new Date(ev.start?.dateTime || ev.start?.date || Date.now()),
            endsAt: ev.end?.dateTime ? new Date(ev.end.dateTime) : undefined,
            allDay: !!ev.start?.date,
            location: ev.location || undefined,
            color: extCal.color,
          },
          update: {
            title: ev.summary,
            description: ev.description || undefined,
            startsAt: new Date(ev.start?.dateTime || ev.start?.date || Date.now()),
            endsAt: ev.end?.dateTime ? new Date(ev.end.dateTime) : undefined,
          },
        });
      }
    }
  }

  await prisma.calendarConnection.update({
    where: { id: connection.id },
    data: { lastSyncedAt: new Date() },
  });

  res.json({ synced: true });
});

// Get events
router.get('/events/:familyId', async (req, res) => {
  const { familyId } = req.params;
  const { from, to } = req.query;
  const events = await prisma.calendarEvent.findMany({
    where: {
      familyId,
      startsAt: { gte: from ? new Date(from as string) : undefined },
      endsAt: { lte: to ? new Date(to as string) : undefined },
    },
    include: { assignedMembers: true },
    orderBy: { startsAt: 'asc' },
  });
  res.json(events);
});

// Create internal event
router.post('/events', async (req, res) => {
  const { familyId, title, description, startsAt, endsAt, allDay, location, color, assignedMemberIds } = req.body;
  const event = await prisma.calendarEvent.create({
    data: {
      familyId,
      source: 'INTERNAL',
      title,
      description,
      startsAt: new Date(startsAt),
      endsAt: endsAt ? new Date(endsAt) : undefined,
      allDay: allDay || false,
      location,
      color,
    },
  });
  res.json(event);
});

export default router;
