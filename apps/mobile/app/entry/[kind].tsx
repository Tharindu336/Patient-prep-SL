import React, { useMemo, useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import { CalendarDays, Clock, TriangleAlert, X } from "lucide-react-native";
import { makeId } from "../../src/lib/ids";
import type { EntryKind } from "../../src/lib/prep";
import { useHealthStore } from "../../src/stores/healthStore";
import { spacing } from "../../src/theme/spacing";
import { useAppTheme } from "../../src/theme/themeStore";
import { Button, Field, IconButton, Pill, Text, haptics } from "../../src/ui";

const titles: Record<EntryKind, [string, string]> = {
  appointment: ["Add your visit", "Edit your visit"],
  symptom: ["Add a symptom", "Edit symptom"],
  medication: ["Add a medicine", "Edit medicine"],
  question: ["Add a question", "Edit question"]
};

export default function EntrySheet() {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ kind: string; id?: string }>();
  const kind = (["appointment", "symptom", "medication", "question"].includes(params.kind) ? params.kind : "symptom") as EntryKind;
  const editing = !!params.id;

  const close = () => (router.canGoBack() ? router.back() : router.replace("/today"));

  return (
    <View style={styles.root}>
      <Pressable style={[StyleSheet.absoluteFill, { backgroundColor: colors.overlay }]} onPress={close} accessibilityLabel="Close" />
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.sheetWrap} pointerEvents="box-none">
        <View style={[styles.sheet, { backgroundColor: colors.background, paddingBottom: Math.max(insets.bottom, spacing.md) }]}>
          <View style={[styles.grabber, { backgroundColor: colors.borderStrong }]} />
          <View style={styles.header}>
            <Text variant="headline" accessibilityRole="header" style={{ flex: 1 }}>
              {titles[kind][editing ? 1 : 0]}
            </Text>
            <IconButton icon={<X size={22} color={colors.textMain} />} label="Close" onPress={close} />
          </View>
          {kind === "symptom" && <SymptomForm id={params.id} onDone={close} />}
          {kind === "medication" && <MedicationForm id={params.id} onDone={close} />}
          {kind === "question" && <QuestionForm id={params.id} onDone={close} />}
          {kind === "appointment" && <AppointmentForm id={params.id} onDone={close} />}
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

function FormBody({ children, footer }: { children: React.ReactNode; footer: React.ReactNode }) {
  return (
    <>
      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        {children}
      </ScrollView>
      <View style={styles.footer}>{footer}</View>
    </>
  );
}

function PillRow({ options, value, onPick }: { options: string[]; value: string; onPick: (v: string) => void }) {
  return (
    <View style={styles.pills}>
      {options.map((option) => (
        <Pill key={option} label={option} selected={value.toLowerCase() === option.toLowerCase()} onPress={() => onPick(option)} />
      ))}
    </View>
  );
}

/* ---------------- Symptom ---------------- */

const commonSymptoms = ["Headache", "Fever", "Cough", "Chest pain", "Dizziness", "Back pain", "Tiredness", "Stomach pain"];
const durations = ["Since today", "2–3 days", "About a week", "Over a month"];

function SymptomForm({ id, onDone }: { id?: string; onDone: () => void }) {
  const { colors } = useAppTheme();
  const existing = useHealthStore((s) => s.data.symptoms.find((x) => x.id === id));
  const add = useHealthStore((s) => s.addSymptom);
  const update = useHealthStore((s) => s.updateSymptom);

  const [symptom, setSymptom] = useState(existing?.symptom ?? "");
  const [intensity, setIntensity] = useState(existing?.intensity ?? 5);
  const [duration, setDuration] = useState(existing && existing.duration !== "Not specified" ? existing.duration : "");
  const [notes, setNotes] = useState(existing?.notes ?? "");
  const [error, setError] = useState("");

  const level = intensity >= 8 ? "Severe" : intensity >= 4 ? "Moderate" : "Mild";
  const levelColor = intensity >= 8 ? colors.alertRed : intensity >= 4 ? colors.warning : colors.secondary;

  async function save() {
    if (!symptom.trim()) {
      setError("Name the symptom, for example headache.");
      haptics.warn();
      return;
    }
    const fields = { symptom: symptom.trim(), intensity, duration: duration.trim() || "Not specified", notes: notes.trim() };
    if (existing) await update(existing.id, fields);
    else await add({ id: makeId("symptom"), ...fields, createdAt: new Date().toISOString() });
    haptics.success();
    onDone();
  }

  return (
    <FormBody footer={<Button title={existing ? "Save changes" : "Save symptom"} onPress={() => void save()} />}>
      <Field label="What are you feeling?" value={symptom} onChangeText={(v) => { setSymptom(v); setError(""); }} placeholder="Describe it in your own words" error={error} />
      <PillRow options={commonSymptoms} value={symptom} onPick={(v) => { setSymptom(v); setError(""); }} />

      <View style={styles.group}>
        <View style={styles.rowBetween}>
          <Text variant="label">How strong is it?</Text>
          <Text variant="label" style={{ color: levelColor }}>
            {intensity} of 10, {level.toLowerCase()}
          </Text>
        </View>
        <View style={styles.scale}>
          {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => {
            const active = n <= intensity;
            const c = n >= 8 ? colors.alertRed : n >= 4 ? colors.warning : colors.secondary;
            return (
              <Pressable
                key={n}
                onPress={() => {
                  haptics.tap();
                  setIntensity(n);
                }}
                accessibilityRole="adjustable"
                accessibilityLabel={`Strength ${n} of 10`}
                accessibilityState={{ selected: n === intensity }}
                style={[styles.scaleStep, { backgroundColor: active ? c : colors.surface, borderColor: active ? c : colors.borderStrong, height: 38 + n * 3.4 }]}
              >
                <Text variant="caption" style={{ color: active ? colors.white : colors.textMuted, fontWeight: "700" }}>
                  {n}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <View style={styles.rowBetween}>
          <Text variant="caption" tone="muted">Barely there</Text>
          <Text variant="caption" tone="muted">Worst ever</Text>
        </View>
        {intensity >= 8 ? (
          <View style={[styles.alert, { backgroundColor: colors.errorSoft }]}>
            <TriangleAlert size={18} color={colors.alertRed} />
            <Text variant="small" style={{ flex: 1 }}>
              Very strong or sudden symptoms may need urgent care. Call 1990 or go to the nearest hospital rather than waiting.
            </Text>
          </View>
        ) : null}
      </View>

      <View style={styles.group}>
        <Text variant="label">How long has it been going on?</Text>
        <PillRow options={durations} value={duration} onPick={setDuration} />
        <Field label="Or describe it" value={duration} onChangeText={setDuration} placeholder="For example, comes and goes for 2 weeks" />
      </View>

      <Field label="Anything else? (optional)" value={notes} onChangeText={setNotes} multiline placeholder="What makes it better or worse, when it happens…" />
    </FormBody>
  );
}

/* ---------------- Medication ---------------- */

const frequencies = ["Once a day", "Twice a day", "Three times a day", "Only when needed"];
const instructionsOptions = ["After meals", "Before meals", "At bedtime", "With water"];

function MedicationForm({ id, onDone }: { id?: string; onDone: () => void }) {
  const existing = useHealthStore((s) => s.data.medications.find((x) => x.id === id));
  const add = useHealthStore((s) => s.addMedication);
  const update = useHealthStore((s) => s.updateMedication);

  const clean = (v?: string) => (v && v !== "Not specified" ? v : "");
  const [name, setName] = useState(existing?.name ?? "");
  const [dosage, setDosage] = useState(clean(existing?.dosage));
  const [frequency, setFrequency] = useState(clean(existing?.frequency));
  const [instructions, setInstructions] = useState(existing?.instructions ?? "");
  const [error, setError] = useState("");

  async function save() {
    if (!name.trim()) {
      setError("Enter the medicine name as it appears on the packet.");
      haptics.warn();
      return;
    }
    const fields = {
      name: name.trim(),
      dosage: dosage.trim() || "Not specified",
      frequency: frequency.trim() || "Not specified",
      instructions: instructions.trim()
    };
    if (existing) await update(existing.id, fields);
    else await add({ id: makeId("med"), ...fields, createdAt: new Date().toISOString() });
    haptics.success();
    onDone();
  }

  return (
    <FormBody footer={<Button title={existing ? "Save changes" : "Save medicine"} onPress={() => void save()} />}>
      <Field label="Medicine name" value={name} onChangeText={(v) => { setName(v); setError(""); }} placeholder="For example, Metformin" error={error} hint="Copy the name from the packet or prescription." />
      <Field label="Dose (optional)" value={dosage} onChangeText={setDosage} placeholder="For example, 500 mg or 1 tablet" />
      <View style={styles.group}>
        <Text variant="label">How often?</Text>
        <PillRow options={frequencies} value={frequency} onPick={setFrequency} />
      </View>
      <View style={styles.group}>
        <Text variant="label">How do you take it? (optional)</Text>
        <PillRow options={instructionsOptions} value={instructions} onPick={setInstructions} />
        <Field label="Other instructions" value={instructions} onChangeText={setInstructions} placeholder="Anything the doctor should know" />
      </View>
    </FormBody>
  );
}

/* ---------------- Question ---------------- */

function QuestionForm({ id, onDone }: { id?: string; onDone: () => void }) {
  const questions = useHealthStore((s) => s.data.questions);
  const latestSymptom = useHealthStore((s) => s.data.symptoms[0]?.symptom);
  const existing = questions.find((x) => x.id === id);
  const add = useHealthStore((s) => s.addQuestion);
  const update = useHealthStore((s) => s.updateQuestion);
  const [text, setText] = useState(existing?.text ?? "");
  const [error, setError] = useState("");

  const suggestions = useMemo(() => {
    const base = ["What tests might I need?", "When should I come back?", "Which warning signs mean I should seek urgent care?"];
    const s = latestSymptom?.toLowerCase();
    const specific = s
      ? [`What could be causing my ${s}?`, `What should I track about my ${s}?`, `Is there anything I should avoid while I have ${s}?`]
      : [];
    return [...specific, ...base].filter((q) => !questions.some((x) => x.text.toLowerCase() === q.toLowerCase()));
  }, [latestSymptom, questions]);

  async function save(value = text) {
    const v = value.trim();
    if (!v) {
      setError("Type your question or pick one below.");
      haptics.warn();
      return;
    }
    if (!existing && questions.some((q) => q.text.toLowerCase() === v.toLowerCase())) {
      setError("This question is already in your list.");
      haptics.warn();
      return;
    }
    if (existing) await update(existing.id, { text: v });
    else await add({ id: makeId("question"), text: v, category: "priority", asked: false, createdAt: new Date().toISOString() });
    haptics.success();
    onDone();
  }

  return (
    <FormBody footer={<Button title={existing ? "Save changes" : "Save question"} onPress={() => void save()} />}>
      <Field label="Your question" value={text} onChangeText={(v) => { setText(v); setError(""); }} multiline placeholder="What do you want to ask the doctor?" error={error} />
      {!existing && suggestions.length ? (
        <View style={styles.group}>
          <Text variant="label">Or tap a suggestion to add it</Text>
          {suggestions.map((q) => (
            <SuggestionRow key={q} text={q} onPress={() => void save(q)} />
          ))}
        </View>
      ) : null}
    </FormBody>
  );
}

function SuggestionRow({ text, onPress }: { text: string; onPress: () => void }) {
  const { colors } = useAppTheme();
  return (
    <Pressable
      onPress={() => {
        haptics.tap();
        onPress();
      }}
      accessibilityRole="button"
      accessibilityLabel={`Add question: ${text}`}
      style={({ pressed }) => [styles.suggestion, { backgroundColor: colors.surface, borderColor: colors.border }, pressed && { opacity: 0.75 }]}
    >
      <Text variant="body" style={{ flex: 1 }}>
        {text}
      </Text>
      <Text variant="label" tone="primary">
        Add
      </Text>
    </Pressable>
  );
}

/* ---------------- Appointment ---------------- */

const specialties = ["General physician", "Cardiologist", "Diabetes clinic", "Dermatologist", "Paediatrician", "ENT"];
const timeGroups: Array<[string, string[]]> = [
  ["Morning", ["8:00 AM", "8:30 AM", "9:00 AM", "9:30 AM", "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM"]],
  ["Afternoon", ["12:00 PM", "1:00 PM", "2:00 PM", "2:30 PM", "3:00 PM", "3:30 PM", "4:00 PM", "4:30 PM"]],
  ["Evening", ["5:00 PM", "5:30 PM", "6:00 PM", "6:30 PM", "7:00 PM", "7:30 PM", "8:00 PM"]]
];

function nextDays(count: number) {
  return Array.from({ length: count }, (_, i) => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + i);
    return d;
  });
}

function combine(date: Date, time: string) {
  const [clock, meridiem] = time.split(" ");
  const [h, m] = clock.split(":").map(Number);
  const d = new Date(date);
  d.setHours((h % 12) + (meridiem === "PM" ? 12 : 0), m, 0, 0);
  return d;
}

function AppointmentForm({ id, onDone }: { id?: string; onDone: () => void }) {
  const { colors } = useAppTheme();
  const existing = useHealthStore((s) => s.data.appointments.find((x) => x.id === id));
  const add = useHealthStore((s) => s.addAppointment);
  const update = useHealthStore((s) => s.updateAppointment);

  const [doctorName, setDoctorName] = useState(existing?.doctorName ?? "");
  const [specialty, setSpecialty] = useState(existing?.specialty ?? "");
  const [location, setLocation] = useState(existing && existing.location !== "Not specified" ? existing.location : "");
  const initialStart = existing?.startsAt ? new Date(existing.startsAt) : null;
  const [date, setDate] = useState<Date | null>(initialStart ? new Date(initialStart.getFullYear(), initialStart.getMonth(), initialStart.getDate()) : null);
  const [time, setTime] = useState(initialStart ? initialStart.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }) : "");
  const [error, setError] = useState("");
  const days = useMemo(() => nextDays(45), []);

  const label =
    date && time
      ? `${date.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" })} at ${time}`
      : date
        ? date.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" })
        : "";

  async function save() {
    if (!doctorName.trim()) {
      setError("Enter the doctor's name, for example Dr. Perera.");
      haptics.warn();
      return;
    }
    const startsAt = date ? (time ? combine(date, time) : date).toISOString() : undefined;
    const fields = {
      doctorName: doctorName.trim(),
      specialty: specialty.trim() || "General consultation",
      location: location.trim() || "Not specified",
      ...(label ? { dateTime: label, startsAt } : {})
    };
    if (existing) await update(existing.id, fields);
    else
      await add({
        id: makeId("appointment"),
        dateTime: "Time not set",
        ...fields,
        createdAt: new Date().toISOString()
      });
    haptics.success();
    onDone();
  }

  return (
    <FormBody footer={<Button title={existing ? "Save changes" : "Save visit"} onPress={() => void save()} />}>
      <Field label="Doctor" value={doctorName} onChangeText={(v) => { setDoctorName(v); setError(""); }} placeholder="Dr. Perera" error={error} />
      <View style={styles.group}>
        <Text variant="label">Type of doctor or clinic</Text>
        <PillRow options={specialties} value={specialty} onPick={setSpecialty} />
        <Field label="Or type it" value={specialty} onChangeText={setSpecialty} placeholder="For example, Neurologist" />
      </View>
      <Field label="Hospital or clinic (optional)" value={location} onChangeText={setLocation} placeholder="For example, National Hospital, Colombo" />

      <View style={styles.group}>
        <View style={styles.inline}>
          <CalendarDays size={18} color={colors.primary} />
          <Text variant="label">Date</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dayRow}>
          {days.map((d) => {
            const active = !!date && d.getTime() === date.getTime();
            return (
              <Pressable
                key={d.toISOString()}
                onPress={() => {
                  haptics.tap();
                  setDate(d);
                }}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                accessibilityLabel={d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}
                style={[styles.day, { backgroundColor: active ? colors.primary : colors.surface, borderColor: active ? colors.primary : colors.border }]}
              >
                <Text variant="caption" style={{ color: active ? colors.white : colors.textMuted }}>
                  {d.toLocaleDateString("en-GB", { weekday: "short" })}
                </Text>
                <Text variant="title" style={{ color: active ? colors.white : colors.textMain, fontWeight: "700" }}>
                  {d.getDate()}
                </Text>
                <Text variant="caption" style={{ color: active ? colors.white : colors.textMuted }}>
                  {d.toLocaleDateString("en-GB", { month: "short" })}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <View style={styles.group}>
        <View style={styles.inline}>
          <Clock size={18} color={colors.primary} />
          <Text variant="label">Time</Text>
        </View>
        {timeGroups.map(([group, slots]) => (
          <View key={group} style={{ gap: 6 }}>
            <Text variant="caption" tone="muted">
              {group}
            </Text>
            <PillRow options={slots} value={time} onPick={setTime} />
          </View>
        ))}
      </View>

      {label ? (
        <View style={[styles.summaryChip, { backgroundColor: colors.primaryLight }]}>
          <Text variant="label" style={{ color: colors.primaryDark }}>
            {label}
          </Text>
        </View>
      ) : existing ? (
        <Text variant="small" tone="muted">
          Currently: {existing.dateTime}. Pick a new date to change it.
        </Text>
      ) : null}
    </FormBody>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: "flex-end"
  },
  sheetWrap: {
    maxHeight: "94%"
  },
  sheet: {
    borderTopLeftRadius: spacing.radiusXl,
    borderTopRightRadius: spacing.radiusXl,
    overflow: "hidden"
  },
  grabber: {
    width: 44,
    height: 5,
    borderRadius: 3,
    alignSelf: "center",
    marginTop: 10
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.screen,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm
  },
  body: {
    paddingHorizontal: spacing.screen,
    paddingBottom: spacing.lg,
    gap: spacing.lg
  },
  footer: {
    paddingHorizontal: spacing.screen,
    paddingTop: spacing.sm
  },
  group: {
    gap: spacing.sm
  },
  pills: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  scale: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 5
  },
  scaleStep: {
    flex: 1,
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "flex-end",
    paddingBottom: 4
  },
  alert: {
    flexDirection: "row",
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: spacing.radiusMd
  },
  suggestion: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: spacing.radiusMd,
    borderWidth: 1
  },
  inline: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6
  },
  dayRow: {
    gap: spacing.sm,
    paddingRight: spacing.md
  },
  day: {
    width: 64,
    paddingVertical: spacing.sm,
    borderRadius: spacing.radiusMd,
    borderWidth: 1.5,
    alignItems: "center",
    gap: 2
  },
  summaryChip: {
    borderRadius: spacing.radiusMd,
    padding: spacing.md
  }
});
