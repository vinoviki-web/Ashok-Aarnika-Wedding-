import { wedding } from '@/data/wedding';

const stamp = (iso: string) => new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
const where = () => `${wedding.venue.name}, ${wedding.venue.address.join(', ')}`;

export function googleCalendarUrl() {
  const c = wedding.ceremony;
  const q = new URLSearchParams({
    action: 'TEMPLATE',
    text: c.title,
    dates: `${stamp(c.start)}/${stamp(c.end)}`,
    location: where(),
    details: 'We would be honoured by your presence.',
  });
  return `https://calendar.google.com/calendar/render?${q.toString()}`;
}

export function icsFile() {
  const c = wedding.ceremony;
  const esc = (s: string) => s.replace(/([,;\\])/g, '\\$1');
  const body = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Wedding Invitation//EN',
    'BEGIN:VEVENT',
    `UID:${stamp(c.start)}-wedding@invitation`,
    `DTSTAMP:${stamp(new Date().toISOString())}`,
    `DTSTART:${stamp(c.start)}`,
    `DTEND:${stamp(c.end)}`,
    `SUMMARY:${esc(c.title)}`,
    `LOCATION:${esc(where())}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
  return new Blob([body], { type: 'text/calendar' });
}
