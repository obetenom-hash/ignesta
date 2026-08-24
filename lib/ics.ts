type ICSEvent = {
  uid: string;
  summary: string;
  description: string;
  location: string;
  dateISO: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
};

function toICSDateTime(dateISO: string, time: string): string {
  return `${dateISO.replace(/-/g, "")}T${time.replace(":", "")}00`;
}

function escapeICS(text: string): string {
  return text.replace(/[\\,;]/g, (c) => `\\${c}`).replace(/\n/g, "\\n");
}

/** Builds a single .ics file containing one or more events. */
export function buildICS(events: ICSEvent[]): string {
  const stamp = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Ignesta Natural Hair Salon//Booking//EN", "CALSCALE:GREGORIAN"];

  for (const event of events) {
    lines.push(
      "BEGIN:VEVENT",
      `UID:${event.uid}@ignesta.com`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${toICSDateTime(event.dateISO, event.startTime)}`,
      `DTEND:${toICSDateTime(event.dateISO, event.endTime)}`,
      `SUMMARY:${escapeICS(event.summary)}`,
      `DESCRIPTION:${escapeICS(event.description)}`,
      `LOCATION:${escapeICS(event.location)}`,
      "END:VEVENT"
    );
  }

  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}

export function downloadICS(filename: string, content: string): void {
  const blob = new Blob([content], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
