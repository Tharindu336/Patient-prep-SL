import React, { useEffect, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { CircleCheck, Circle, HelpCircle, Pill, Plus, Stethoscope } from "lucide-react-native";
import { entryRoute } from "../../src/lib/prep";
import { useHealthStore } from "../../src/stores/healthStore";
import { spacing } from "../../src/theme/spacing";
import { elevation } from "../../src/theme/shadows";
import { useAppTheme } from "../../src/theme/themeStore";
import { DeviceOnly, EmptyState, Page, RecordRow, Segmented, Text, haptics } from "../../src/ui";

type Tab = "symptom" | "medication" | "question";

const addLabel: Record<Tab, string> = {
  symptom: "Add symptom",
  medication: "Add medicine",
  question: "Add question"
};

function severityColor(level: number, colors: ReturnType<typeof useAppTheme>["colors"]) {
  if (level >= 8) return colors.alertRed;
  if (level >= 4) return colors.warning;
  return colors.secondary;
}

export default function Records() {
  const { colors } = useAppTheme();
  const params = useLocalSearchParams<{ tab?: string }>();
  const [tab, setTab] = useState<Tab>("symptom");
  const data = useHealthStore((s) => s.data);
  const deleteSymptom = useHealthStore((s) => s.deleteSymptom);
  const deleteMedication = useHealthStore((s) => s.deleteMedication);
  const deleteQuestion = useHealthStore((s) => s.deleteQuestion);
  const toggleQuestionAsked = useHealthStore((s) => s.toggleQuestionAsked);

  useEffect(() => {
    if (params.tab === "symptom" || params.tab === "medication" || params.tab === "question") setTab(params.tab);
  }, [params.tab]);

  const askedCount = data.questions.filter((q) => q.asked).length;

  return (
    <View style={{ flex: 1 }}>
      <Page title="Records" subtitle="Everything you've noted for your doctor." tabBarSpace action={<DeviceOnly />}>
        <Segmented<Tab>
          value={tab}
          onChange={setTab}
          options={[
            { value: "symptom", label: "Symptoms", count: data.symptoms.length },
            { value: "medication", label: "Medicines", count: data.medications.length },
            { value: "question", label: "Questions", count: data.questions.length }
          ]}
        />

        {tab === "symptom" &&
          (data.symptoms.length === 0 ? (
            <EmptyState
              icon={<Stethoscope size={26} color={colors.primary} />}
              title="No symptoms yet"
              body="Note what you feel, when it started and how strong it is. Small details help your doctor."
            />
          ) : (
            data.symptoms.map((item) => (
              <RecordRow
                key={item.id}
                leading={
                  <View style={[styles.severity, { borderColor: severityColor(item.intensity, colors) }]}>
                    <Text variant="label" style={{ color: severityColor(item.intensity, colors), fontWeight: "700" }}>
                      {item.intensity}
                    </Text>
                  </View>
                }
                title={item.symptom}
                meta={`Strength ${item.intensity} of 10, for ${item.duration.toLowerCase()}`}
                note={item.notes || undefined}
                deleteNoun="symptom"
                onEdit={() => router.push(entryRoute("symptom", item.id))}
                onDelete={() => void deleteSymptom(item.id)}
              />
            ))
          ))}

        {tab === "medication" &&
          (data.medications.length === 0 ? (
            <EmptyState
              icon={<Pill size={26} color={colors.primary} />}
              title="No medicines yet"
              body="List everything you take, including vitamins, Ayurvedic or herbal remedies."
            />
          ) : (
            data.medications.map((item) => (
              <RecordRow
                key={item.id}
                leading={
                  <View style={[styles.iconDot, { backgroundColor: colors.primaryLight }]}>
                    <Pill size={20} color={colors.primary} />
                  </View>
                }
                title={item.name}
                meta={[item.dosage, item.frequency].filter((v) => v && v !== "Not specified").join(", ") || "Dose not added"}
                note={item.instructions || undefined}
                deleteNoun="medicine"
                onEdit={() => router.push(entryRoute("medication", item.id))}
                onDelete={() => void deleteMedication(item.id)}
              />
            ))
          ))}

        {tab === "question" && (
          <>
            {data.questions.length > 0 ? (
              <Text variant="small" tone="muted">
                Tap the circle when the doctor has answered. {askedCount} of {data.questions.length} answered.
              </Text>
            ) : null}
            {data.questions.length === 0 ? (
              <EmptyState
                icon={<HelpCircle size={26} color={colors.primary} />}
                title="No questions yet"
                body="Write down what you want to ask. It's easy to forget once you're in the room."
              />
            ) : (
              data.questions.map((item) => (
                <RecordRow
                  key={item.id}
                  leading={
                    <Pressable
                      onPress={() => {
                        haptics.tap();
                        void toggleQuestionAsked(item.id);
                      }}
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: item.asked }}
                      accessibilityLabel="Mark as answered"
                      hitSlop={8}
                    >
                      {item.asked ? <CircleCheck size={28} color={colors.secondary} /> : <Circle size={28} color={colors.borderStrong} />}
                    </Pressable>
                  }
                  title={item.text}
                  done={item.asked}
                  onToggle={() => void toggleQuestionAsked(item.id)}
                  deleteNoun="question"
                  onEdit={() => router.push(entryRoute("question", item.id))}
                  onDelete={() => void deleteQuestion(item.id)}
                />
              ))
            )}
          </>
        )}
      </Page>

      <Pressable
        onPress={() => {
          haptics.tap();
          router.push(entryRoute(tab));
        }}
        accessibilityRole="button"
        style={({ pressed }) => [styles.fab, { backgroundColor: colors.primary }, elevation(3, colors.shadow), pressed && { transform: [{ scale: 0.96 }] }]}
      >
        <Plus size={22} color={colors.white} />
        <Text variant="subtitle" tone="inverse" style={{ fontWeight: "600" }}>
          {addLabel[tab]}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  severity: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2.5,
    alignItems: "center",
    justifyContent: "center"
  },
  iconDot: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center"
  },
  fab: {
    position: "absolute",
    right: spacing.screen,
    bottom: 118,
    minHeight: 54,
    borderRadius: 27,
    paddingHorizontal: spacing.lg,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm
  }
});
