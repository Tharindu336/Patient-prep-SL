import React, { useMemo, useState } from "react";
import { Alert, Pressable, Share, StyleSheet, View } from "react-native";
import { Bookmark, Check, ChevronDown, ChevronUp, Share2, Sparkles, Trash2 } from "lucide-react-native";
import { buildHealthSummary } from "@patientprep/shared";
import { cleanCoachText } from "../src/lib/coachText";
import { chatWithCoach } from "../src/lib/groqCoach";
import { makeId } from "../src/lib/ids";
import { useAuthStore } from "../src/stores/authStore";
import { useHealthStore } from "../src/stores/healthStore";
import { useProfileStore } from "../src/stores/profileStore";
import { spacing } from "../src/theme/spacing";
import { elevation } from "../src/theme/shadows";
import { useAppTheme } from "../src/theme/themeStore";
import type { HealthData } from "../src/types/health";
import { Button, Disclaimer, IconButton, Page, SectionHeader, Text, haptics } from "../src/ui";

const SHARE_FOOTER =
  "Prepared by the patient with PatientPrep SL. This is patient-reported information, not a medical record or diagnosis.";

function plainSummary(data: HealthData, name: string) {
  const a = data.appointments[0];
  const lines = [`Consultation preparation for ${name}`, ""];
  lines.push(a ? `Visit: ${a.doctorName} (${a.specialty}), ${a.dateTime}${a.location !== "Not specified" ? `, ${a.location}` : ""}` : "Visit: not added");
  lines.push("", "Symptoms:");
  lines.push(...(data.symptoms.length ? data.symptoms.map((s) => `- ${s.symptom}: strength ${s.intensity}/10, ${s.duration}${s.notes ? `. ${s.notes}` : ""}`) : ["- None noted"]));
  lines.push("", "Current medicines:");
  lines.push(...(data.medications.length ? data.medications.map((m) => `- ${m.name}${m.dosage !== "Not specified" ? ` ${m.dosage}` : ""}${m.frequency !== "Not specified" ? `, ${m.frequency}` : ""}${m.instructions ? ` (${m.instructions})` : ""}`) : ["- None listed"]));
  lines.push("", "Questions for the doctor:");
  lines.push(...(data.questions.length ? data.questions.map((q, i) => `${i + 1}. ${q.text}`) : ["- None yet"]));
  return lines.join("\n");
}

export default function SummaryScreen() {
  const { colors } = useAppTheme();
  const user = useAuthStore((s) => s.user);
  const fullName = useProfileStore((s) => s.fullName);
  const language = useProfileStore((s) => s.language);
  const data = useHealthStore((s) => s.data);
  const addSummary = useHealthStore((s) => s.addSummary);
  const deleteSummary = useHealthStore((s) => s.deleteSummary);
  const [aiText, setAiText] = useState("");
  const [aiError, setAiError] = useState("");
  const [loading, setLoading] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);

  const name = fullName || user?.fullName || "Patient";
  const text = useMemo(() => plainSummary(data, name), [data, name]);
  const a = data.appointments[0];
  const prepared = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

  async function share(content: string) {
    try {
      await Share.share({ message: `${content}\n\n${SHARE_FOOTER}` });
    } catch {
      Alert.alert("Couldn't open sharing", "Try again in a moment.");
    }
  }

  async function saveCopy() {
    await addSummary({ id: makeId("summary"), title: `Summary, ${prepared}`, content: text, source: "local", createdAt: new Date().toISOString() });
    haptics.success();
    Alert.alert("Saved", "This summary is saved on your phone. Find it under Saved summaries.");
  }

  async function generateAi() {
    setLoading(true);
    setAiError("");
    try {
      const res = await chatWithCoach(
        [{ role: "user", content: "Write a concise, doctor-ready consultation summary from my saved notes, with short headings. Don't add diagnoses." }],
        { mode: "appointment_summary", language, healthSummary: buildHealthSummary(data), medicationCount: data.medications.length, symptomCategory: data.symptoms[0]?.symptom ?? "general" }
      );
      setAiText(cleanCoachText(res.content));
      await addSummary({ id: makeId("summary"), title: `Coach summary, ${prepared}`, content: cleanCoachText(res.content), source: "ai", createdAt: new Date().toISOString() });
      haptics.success();
    } catch {
      setAiError("The coach couldn't be reached. Check your connection and try again. Your summary above is complete without it.");
    } finally {
      setLoading(false);
    }
  }

  function confirmDelete(id: string) {
    haptics.warn();
    Alert.alert("Delete this saved summary?", "It will be removed from this phone.", [
      { text: "Keep", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => void deleteSummary(id) }
    ]);
  }

  return (
    <Page
      back
      title="Doctor summary"
      subtitle="Show this at the start of your consultation, or share it before you go."
      action={<IconButton icon={<Share2 size={20} color={colors.primary} />} label="Share summary" tone="tint" onPress={() => void share(text)} />}
    >
      {/* The paper */}
      <View style={[styles.paper, { backgroundColor: colors.surface, borderColor: colors.border }, elevation(2, colors.shadow)]}>
        <View style={[styles.paperHead, { borderBottomColor: colors.border }]}>
          <View style={{ flex: 1 }}>
            <Text variant="title">{name}</Text>
            <Text variant="small" tone="muted">
              Prepared {prepared}
            </Text>
          </View>
          <View style={[styles.stamp, { borderColor: colors.primary }]}>
            <Text variant="caption" tone="primary" style={{ fontWeight: "700" }}>
              Patient notes
            </Text>
          </View>
        </View>

        <DocSection title="Visit">
          {a ? (
            <>
              <Text variant="subtitle" style={{ fontWeight: "600" }}>
                {a.doctorName}, {a.specialty}
              </Text>
              <Text variant="body" tone="muted">
                {a.dateTime}
                {a.location !== "Not specified" ? `\n${a.location}` : ""}
              </Text>
            </>
          ) : (
            <Missing text="No visit added" />
          )}
        </DocSection>

        <DocSection title="Symptoms">
          {data.symptoms.length ? (
            data.symptoms.map((s) => {
              const c = s.intensity >= 8 ? colors.alertRed : s.intensity >= 4 ? colors.warning : colors.secondary;
              return (
                <View key={s.id} style={styles.docItem}>
                  <View style={styles.rowBetween}>
                    <Text variant="subtitle" style={{ fontWeight: "600", flex: 1 }}>
                      {s.symptom}
                    </Text>
                    <Text variant="label" style={{ color: c }}>
                      {s.intensity}/10
                    </Text>
                  </View>
                  <View style={[styles.bar, { backgroundColor: colors.surfaceSoft }]}>
                    <View style={{ width: `${s.intensity * 10}%`, height: "100%", backgroundColor: c, borderRadius: 3 }} />
                  </View>
                  <Text variant="small" tone="muted">
                    {s.duration}
                    {s.notes ? `. ${s.notes}` : ""}
                  </Text>
                </View>
              );
            })
          ) : (
            <Missing text="No symptoms noted" />
          )}
        </DocSection>

        <DocSection title="Current medicines">
          {data.medications.length ? (
            data.medications.map((m) => (
              <View key={m.id} style={styles.docItem}>
                <Text variant="subtitle" style={{ fontWeight: "600" }}>
                  {m.name}
                </Text>
                <Text variant="small" tone="muted">
                  {[m.dosage, m.frequency, m.instructions].filter((v) => v && v !== "Not specified").join(", ") || "Dose not added"}
                </Text>
              </View>
            ))
          ) : (
            <Missing text="No medicines listed" />
          )}
        </DocSection>

        <DocSection title="Questions" last>
          {data.questions.length ? (
            data.questions.map((q, i) => (
              <View key={q.id} style={styles.questionLine}>
                <Text variant="label" tone="primary" style={{ width: 22 }}>
                  {i + 1}.
                </Text>
                <Text variant="body" style={{ flex: 1 }}>
                  {q.text}
                </Text>
                {q.asked ? <Check size={18} color={colors.secondary} /> : null}
              </View>
            ))
          ) : (
            <Missing text="No questions yet" />
          )}
        </DocSection>
      </View>

      <View style={styles.actions}>
        <Button title="Share" icon={<Share2 size={20} color={colors.white} />} onPress={() => void share(text)} style={{ flex: 1 }} />
        <Button title="Save copy" variant="outline" icon={<Bookmark size={20} color={colors.textMain} />} onPress={() => void saveCopy()} style={{ flex: 1 }} />
      </View>

      {/* Coach version */}
      <View style={[styles.aiCard, { backgroundColor: colors.coachTint }]}>
        <View style={styles.rowBetween}>
          <View style={{ flex: 1, gap: 2 }}>
            <Text variant="subtitle" style={{ fontWeight: "600" }}>
              Coach-written version
            </Text>
            <Text variant="small" tone="muted">
              A shorter write-up in {language}. Needs internet.
            </Text>
          </View>
          <Sparkles size={22} color={colors.primary} />
        </View>
        {aiText ? (
          <Text variant="body" selectable>
            {aiText}
          </Text>
        ) : null}
        {aiError ? (
          <Text variant="small" tone="danger">
            {aiError}
          </Text>
        ) : null}
        <Button title={aiText ? "Write it again" : "Write with coach"} variant="soft" size="md" loading={loading} onPress={() => void generateAi()} />
        {aiText ? <Button title="Share coach version" variant="ghost" size="md" onPress={() => void share(aiText)} /> : null}
      </View>

      {data.summaries.length ? (
        <>
          <SectionHeader title="Saved summaries" />
          {data.summaries.map((item) => {
            const open = openId === item.id;
            return (
              <View key={item.id} style={[styles.saved, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <Pressable
                  onPress={() => {
                    haptics.tap();
                    setOpenId(open ? null : item.id);
                  }}
                  accessibilityRole="button"
                  accessibilityState={{ expanded: open }}
                  style={styles.savedHead}
                >
                  <View style={{ flex: 1 }}>
                    <Text variant="subtitle" style={{ fontWeight: "600" }}>
                      {item.title}
                    </Text>
                    <Text variant="small" tone="muted">
                      {item.source === "ai" ? "Written by the coach" : "Your notes"}
                    </Text>
                  </View>
                  {open ? <ChevronUp size={20} color={colors.textMuted} /> : <ChevronDown size={20} color={colors.textMuted} />}
                </Pressable>
                {open ? (
                  <>
                    <Text variant="small" selectable>
                      {item.content}
                    </Text>
                    <View style={styles.savedActions}>
                      <IconButton icon={<Share2 size={18} color={colors.primary} />} label="Share" tone="tint" size={40} onPress={() => void share(item.content)} />
                      <IconButton icon={<Trash2 size={18} color={colors.alertRed} />} label="Delete" tone="danger" size={40} onPress={() => confirmDelete(item.id)} />
                    </View>
                  </>
                ) : null}
              </View>
            );
          })}
        </>
      ) : null}

      <Disclaimer />
    </Page>
  );
}

function DocSection({ title, children, last = false }: { title: string; children: React.ReactNode; last?: boolean }) {
  const { colors } = useAppTheme();
  return (
    <View style={[styles.docSection, !last && { borderBottomWidth: 1, borderBottomColor: colors.border }]}>
      <Text variant="label" tone="primary">
        {title}
      </Text>
      <View style={{ gap: spacing.md }}>{children}</View>
    </View>
  );
}

function Missing({ text }: { text: string }) {
  return (
    <Text variant="body" tone="faint" style={{ fontStyle: "italic" }}>
      {text}
    </Text>
  );
}

const styles = StyleSheet.create({
  paper: {
    borderRadius: spacing.radiusLg,
    borderWidth: 1,
    paddingHorizontal: spacing.lg
  },
  paperHead: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.lg,
    borderBottomWidth: 1
  },
  stamp: {
    borderWidth: 1.5,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    transform: [{ rotate: "-4deg" }]
  },
  docSection: {
    paddingVertical: spacing.md,
    gap: spacing.sm
  },
  docItem: {
    gap: 4
  },
  rowBetween: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md
  },
  bar: {
    height: 6,
    borderRadius: 3,
    overflow: "hidden"
  },
  questionLine: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm
  },
  actions: {
    flexDirection: "row",
    gap: spacing.sm
  },
  aiCard: {
    borderRadius: spacing.radiusLg,
    padding: spacing.card,
    gap: spacing.md
  },
  saved: {
    borderWidth: 1,
    borderRadius: spacing.radiusLg,
    padding: spacing.md,
    gap: spacing.md
  },
  savedHead: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md
  },
  savedActions: {
    flexDirection: "row",
    gap: spacing.sm,
    justifyContent: "flex-end"
  }
});
