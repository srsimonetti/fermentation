import { google } from "googleapis";
import { db } from "./db";

function getOAuth2Client(accessToken: string) {
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET
  );
  oauth2Client.setCredentials({ access_token: accessToken });
  return oauth2Client;
}

function getCalendar(accessToken: string) {
  return google.calendar({ version: "v3", auth: getOAuth2Client(accessToken) });
}

export async function createCalendarEvent(
  accessToken: string,
  event: {
    title: string;
    description?: string;
    scheduledAt: Date;
    durationMinutes?: number;
  }
) {
  const calendar = getCalendar(accessToken);
  const startTime = event.scheduledAt.toISOString();
  const endTime = new Date(
    event.scheduledAt.getTime() + (event.durationMinutes ?? 30) * 60 * 1000
  ).toISOString();

  const res = await calendar.events.insert({
    calendarId: "primary",
    requestBody: {
      summary: `🫙 ${event.title}`,
      description: event.description,
      start: { dateTime: startTime },
      end: { dateTime: endTime },
      reminders: {
        useDefault: false,
        overrides: [{ method: "popup", minutes: 30 }],
      },
    },
  });

  return res.data.id;
}

export async function deleteCalendarEvent(
  accessToken: string,
  googleEventId: string
) {
  const calendar = getCalendar(accessToken);
  await calendar.events.delete({
    calendarId: "primary",
    eventId: googleEventId,
  });
}

export async function syncProjectToCalendar(
  accessToken: string,
  projectId: string
) {
  const events = await db.scheduleEvent.findMany({
    where: { projectId, googleCalendarEventId: null, completed: false },
    include: { project: true },
  });

  const results = [];
  for (const event of events) {
    const googleEventId = await createCalendarEvent(accessToken, {
      title: `${event.project.name}: ${event.title}`,
      description: event.description ?? undefined,
      scheduledAt: event.scheduledAt,
    });

    if (googleEventId) {
      await db.scheduleEvent.update({
        where: { id: event.id },
        data: { googleCalendarEventId: googleEventId },
      });
      results.push({ eventId: event.id, googleEventId });
    }
  }

  return results;
}
