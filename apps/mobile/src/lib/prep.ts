import type { HealthData } from "../types/health";

export type EntryKind = "appointment" | "symptom" | "medication" | "question";

export type PrepStep = {
  kind: EntryKind;
  title: string;
  done: boolean;
  detail: string;
  cta: string;
};

function plural(n: number, one: string, many = `${one}s`) {
  return `${n} ${n === 1 ? one : many}`;
}

/** The preparation journey, in the order a patient naturally fills it in. */
export function prepSteps(data: HealthData): PrepStep[] {
  const appointment = data.appointments[0];
  return [
    {
      kind: "appointment",
      title: "Add your visit",
      done: !!appointment,
      detail: appointment ? `${appointment.doctorName}, ${appointment.dateTime}` : "Doctor, clinic and time",
      cta: appointment ? "Edit" : "Add visit"
    },
    {
      kind: "symptom",
      title: "Describe your symptoms",
      done: data.symptoms.length > 0,
      detail: data.symptoms.length ? plural(data.symptoms.length, "symptom") + " noted" : "When it started, how strong, what helps",
      cta: data.symptoms.length ? "Add another" : "Add symptom"
    },
    {
      kind: "medication",
      title: "List your medicines",
      done: data.medications.length > 0,
      detail: data.medications.length ? plural(data.medications.length, "medicine") + " listed" : "Include vitamins and herbal remedies",
      cta: data.medications.length ? "Add another" : "Add medicine"
    },
    {
      kind: "question",
      title: "Write your questions",
      done: data.questions.length > 0,
      detail: data.questions.length ? plural(data.questions.length, "question") + " ready" : "What do you want to ask the doctor?",
      cta: data.questions.length ? "Add another" : "Add question"
    }
  ];
}

export function readiness(data: HealthData) {
  const steps = prepSteps(data);
  return Math.round((steps.filter((s) => s.done).length / steps.length) * 100);
}

export function greeting(now = new Date()) {
  const h = now.getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

/** "Today", "Tomorrow", "In 5 days", or null when there's no date / it has passed. */
export function countdown(startsAt?: string, now = new Date()) {
  if (!startsAt) return null;
  const start = new Date(startsAt);
  if (Number.isNaN(start.getTime())) return null;
  const day = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diff = Math.round((day(start) - day(now)) / 86_400_000);
  if (diff < 0) return "Visit date has passed";
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  return `In ${diff} days`;
}

export function firstName(fullName?: string) {
  return (fullName ?? "").trim().split(/\s+/)[0] || "there";
}

export function initials(fullName?: string) {
  const parts = (fullName ?? "").trim().split(/\s+/).filter(Boolean);
  return (parts[0]?.[0] ?? "P").toUpperCase() + (parts[1]?.[0] ?? "").toUpperCase();
}

export const entryRoute = (kind: EntryKind, id?: string) =>
  (id ? `/entry/${kind}?id=${id}` : `/entry/${kind}`) as `/entry/${string}`;
