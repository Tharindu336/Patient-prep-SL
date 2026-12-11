import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { MessageCircleHeart, Phone, Plus, SendHorizontal, Sparkles, Trash2 } from "lucide-react-native";
import { LANGUAGES, buildHealthSummary, type CoachMode, type Language } from "@patientprep/shared";
import { chatWithCoach, type ChatMessage } from "../../src/lib/groqCoach";
import { cleanCoachText, extractQuestions } from "../../src/lib/coachText";
import { makeId } from "../../src/lib/ids";
import { clearCoachMessages, loadCoachMessages, saveCoachMessages } from "../../src/lib/localHealthStorage";
import { useAuthStore } from "../../src/stores/authStore";
import { useHealthStore } from "../../src/stores/healthStore";
import { useProfileStore } from "../../src/stores/profileStore";
import { spacing } from "../../src/theme/spacing";
import { fontFamilies } from "../../src/theme/typography";
import { useAppTheme } from "../../src/theme/themeStore";
import { IconButton, Pill, Text, haptics, useKeyboardVisible } from "../../src/ui";

type Message = ChatMessage & { id: string; failed?: boolean };

const languageLabels: Record<Language, string> = { English: "English", Sinhala: "සිංහල", Tamil: "தமிழ்" };

const starters: Array<{ label: string; prompt: string; mode: CoachMode }> = [
  { label: "What should I tell my doctor?", prompt: "Based on my notes, what should I tell my doctor first?", mode: "appointment_summary" },
  { label: "Help me describe my symptoms", prompt: "Help me describe my symptoms clearly: timing, strength and what changes them.", mode: "symptom_questions" },
  { label: "Questions about my medicines", prompt: "What should I ask my doctor about the medicines I take?", mode: "medication_prep" },
  { label: "Is anything urgent?", prompt: "Do any of my notes sound like warning signs I shouldn't wait on?", mode: "urgent_warning_check" },
  { label: "After the visit", prompt: "What follow-up questions should I ask before I leave the consultation?", mode: "follow_up_questions" }
];

const urgentPatterns = [
  "chest pain", "shortness of breath", "difficulty breathing", "can't breathe", "cannot breathe", "stroke",
  "face droop", "fainting", "unconscious", "seizure", "severe bleeding", "suicidal", "self harm",
  "worst headache", "sudden weakness", "allergic reaction", "swollen tongue"
];

const isUrgent = (text: string) => urgentPatterns.some((p) => text.toLowerCase().includes(p));

export default function Coach() {
  const { colors } = useAppTheme();
  const user = useAuthStore((s) => s.user);
  const data = useHealthStore((s) => s.data);
  const wipeVersion = useHealthStore((s) => s.wipeVersion);
  const addQuestion = useHealthStore((s) => s.addQuestion);
  const language = useProfileStore((s) => s.language);
  const updateLanguage = useProfileStore((s) => s.updateLanguage);

  const [messages, setMessages] = useState<Message[]>([]);
  const [ready, setReady] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const listRef = useRef<FlatList<Message>>(null);
  const keyboardOpen = useKeyboardVisible();
  const urgentDraft = useMemo(() => isUrgent(input), [input]);
  const savedQuestions = useMemo(() => new Set(data.questions.map((q) => q.text.toLowerCase())), [data.questions]);

  useEffect(() => {
    let active = true;
    setReady(false);
    void loadCoachMessages(user?.uid, language).then((saved) => {
      if (!active) return;
      setMessages(saved.slice(-30));
      setReady(true);
    });
    return () => {
      active = false;
    };
  }, [user?.uid, language, wipeVersion]);

  useEffect(() => {
    if (!ready) return;
    void saveCoachMessages(user?.uid, language, messages.filter((m) => !m.failed).slice(-30));
  }, [messages, ready, user?.uid, language]);

  const scrollToEnd = () => setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 60);

  async function send(text = input, mode: CoachMode = "general_chat") {
    const content = text.trim();
    if (!content || loading) return;
    haptics.tap();
    const userMessage: Message = { id: makeId("u"), role: "user", content };
    const history = [...messages.filter((m) => !m.failed), userMessage];
    setMessages([...messages, userMessage]);
    setInput("");
    setLoading(true);
    scrollToEnd();

    try {
      const response = await chatWithCoach(history, {
        mode,
        language,
        symptomCategory: data.symptoms[0]?.symptom ?? "general",
        medicationCount: data.medications.length,
        healthSummary: buildHealthSummary(data)
      });
      setMessages((current) => [...current, { id: makeId("a"), role: "assistant" as const, content: response.content }].slice(-30));
    } catch {
      setMessages((current) => [
        ...current,
        {
          id: makeId("e"),
          role: "assistant",
          failed: true,
          content: "I couldn't reach the coach. Check your internet connection and send again. Your notes are safe on this phone."
        }
      ]);
    } finally {
      setLoading(false);
      scrollToEnd();
    }
  }

  async function saveQuestion(text: string) {
    if (savedQuestions.has(text.toLowerCase())) return;
    await addQuestion({ id: makeId("question"), text, category: "priority", asked: false, createdAt: new Date().toISOString() });
    haptics.success();
  }

  function confirmClear() {
    haptics.warn();
    Alert.alert("Clear this conversation?", "Coach messages in this language will be deleted from this phone. Your records stay.", [
      { text: "Keep", style: "cancel" },
      {
        text: "Clear",
        style: "destructive",
        onPress: () => {
          setMessages([]);
          void clearCoachMessages(user?.uid, language);
        }
      }
    ]);
  }

  function renderMessage({ item }: { item: Message }) {
    const mine = item.role === "user";
    const questions = mine || item.failed ? [] : extractQuestions(item.content);
    return (
      <View style={[styles.messageWrap, mine ? styles.mineWrap : styles.theirsWrap]}>
        {!mine ? (
          <View style={[styles.avatar, { backgroundColor: colors.primaryLight }]}>
            <Sparkles size={16} color={colors.primary} />
          </View>
        ) : null}
        <View style={{ flexShrink: 1, gap: 6, alignItems: mine ? "flex-end" : "flex-start" }}>
          <View
            style={[
              styles.bubble,
              mine
                ? { backgroundColor: colors.primary, borderBottomRightRadius: 6 }
                : { backgroundColor: item.failed ? colors.errorSoft : colors.surface, borderColor: colors.border, borderWidth: 1, borderBottomLeftRadius: 6 }
            ]}
          >
            <Text variant="body" style={{ color: mine ? colors.white : colors.textMain }} selectable>
              {mine ? item.content : cleanCoachText(item.content)}
            </Text>
          </View>
          {questions.map((q) => {
            const saved = savedQuestions.has(q.toLowerCase());
            return (
              <Pressable
                key={q}
                onPress={() => void saveQuestion(q)}
                disabled={saved}
                accessibilityRole="button"
                accessibilityLabel={saved ? `Saved: ${q}` : `Add to my questions: ${q}`}
                style={[styles.questionChip, { borderColor: saved ? colors.secondary : colors.borderStrong, backgroundColor: saved ? colors.secondarySoft : colors.surface }]}
              >
                <Plus size={14} color={saved ? colors.secondary : colors.primary} />
                <Text variant="small" style={{ flexShrink: 1, color: saved ? colors.secondary : colors.primaryDark }} numberOfLines={2}>
                  {saved ? "Added: " : ""}
                  {q}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    );
  }

  const empty = ready && messages.length === 0;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <LinearGradient colors={[colors.backgroundDeep, colors.background]} style={styles.sky} pointerEvents="none" />
      <SafeAreaView style={styles.root} edges={["top", "left", "right"]}>
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text variant="display" accessibilityRole="header">
              Coach
            </Text>
            <Text variant="small" tone="muted">
              Helps you prepare. It doesn't diagnose.
            </Text>
          </View>
          {messages.length ? <IconButton icon={<Trash2 size={20} color={colors.textMuted} />} label="Clear conversation" onPress={confirmClear} /> : null}
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.langRow} style={{ flexGrow: 0 }}>
          {LANGUAGES.map((lang) => (
            <Pill
              key={lang}
              label={languageLabels[lang]}
              selected={lang === language}
              onPress={() => user && void updateLanguage(user.uid, lang).catch(() => undefined)}
            />
          ))}
        </ScrollView>

        <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === "ios" ? "padding" : "height"} keyboardVerticalOffset={0}>
          {!ready ? (
            <ActivityIndicator color={colors.primary} style={{ marginTop: spacing.xl }} />
          ) : empty ? (
            <ScrollView contentContainerStyle={styles.emptyWrap} keyboardShouldPersistTaps="handled">
              <View style={[styles.emptyIcon, { backgroundColor: colors.primaryLight }]}>
                <MessageCircleHeart size={34} color={colors.primary} />
              </View>
              <Text variant="title" style={{ textAlign: "center" }}>
                What would help you prepare?
              </Text>
              <Text variant="body" tone="muted" style={{ textAlign: "center", maxWidth: 320 }}>
                The coach can see the symptoms, medicines and questions you've saved, so its answers fit your visit.
              </Text>
              <View style={styles.starters}>
                {starters.map((s) => (
                  <Pressable
                    key={s.label}
                    onPress={() => void send(s.prompt, s.mode)}
                    accessibilityRole="button"
                    style={({ pressed }) => [styles.starter, { backgroundColor: colors.surface, borderColor: colors.border }, pressed && { opacity: 0.8 }]}
                  >
                    <Text variant="body" style={{ flex: 1 }}>
                      {s.label}
                    </Text>
                    <SendHorizontal size={18} color={colors.primary} />
                  </Pressable>
                ))}
              </View>
            </ScrollView>
          ) : (
            <FlatList
              ref={listRef}
              data={messages}
              keyExtractor={(m) => m.id}
              renderItem={renderMessage}
              contentContainerStyle={styles.list}
              onContentSizeChange={scrollToEnd}
              keyboardShouldPersistTaps="handled"
              ListFooterComponent={
                loading ? (
                  <View style={[styles.messageWrap, styles.theirsWrap]}>
                    <View style={[styles.avatar, { backgroundColor: colors.primaryLight }]}>
                      <Sparkles size={16} color={colors.primary} />
                    </View>
                    <View style={[styles.bubble, { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 }]}>
                      <Text variant="body" tone="muted">
                        Thinking…
                      </Text>
                    </View>
                  </View>
                ) : null
              }
            />
          )}

          {urgentDraft ? (
            <View style={[styles.urgent, { backgroundColor: colors.errorSoft }]}>
              <Text variant="small" style={{ flex: 1 }}>
                This sounds like it could be urgent. Don't wait for a chat reply if it's happening now.
              </Text>
              <Pressable
                onPress={() => void Linking.openURL("tel:1990")}
                accessibilityRole="button"
                accessibilityLabel="Call 1990 ambulance"
                style={[styles.callChip, { backgroundColor: colors.alertRed }]}
              >
                <Phone size={16} color={colors.white} />
                <Text variant="label" tone="inverse">
                  1990
                </Text>
              </Pressable>
            </View>
          ) : null}

          <View style={[styles.composer, { backgroundColor: colors.surface, borderColor: colors.border, marginBottom: keyboardOpen ? spacing.sm : 112 }]}>
            <TextInput
              value={input}
              onChangeText={setInput}
              placeholder="Ask about your visit…"
              placeholderTextColor={colors.textFaint}
              multiline
              maxLength={1500}
              accessibilityLabel="Message the coach"
              maxFontSizeMultiplier={1.5}
              style={[styles.input, { color: colors.textMain }]}
            />
            <Pressable
              onPress={() => void send()}
              disabled={!input.trim() || loading}
              accessibilityRole="button"
              accessibilityLabel="Send"
              style={[styles.send, { backgroundColor: input.trim() && !loading ? colors.primary : colors.primaryLight }]}
            >
              <SendHorizontal size={20} color={input.trim() && !loading ? colors.white : colors.primary} />
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1
  },
  sky: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 280
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.screen,
    paddingTop: spacing.lg
  },
  langRow: {
    gap: spacing.sm,
    paddingHorizontal: spacing.screen,
    paddingVertical: spacing.md
  },
  emptyWrap: {
    alignItems: "center",
    paddingHorizontal: spacing.screen,
    paddingBottom: spacing.lg,
    gap: spacing.sm
  },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.sm
  },
  starters: {
    alignSelf: "stretch",
    gap: spacing.sm,
    marginTop: spacing.md
  },
  starter: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: spacing.radiusMd,
    borderWidth: 1
  },
  list: {
    paddingHorizontal: spacing.screen,
    paddingBottom: spacing.md,
    gap: spacing.md
  },
  messageWrap: {
    flexDirection: "row",
    gap: spacing.sm,
    maxWidth: "92%"
  },
  mineWrap: {
    alignSelf: "flex-end"
  },
  theirsWrap: {
    alignSelf: "flex-start"
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4
  },
  bubble: {
    borderRadius: 20,
    paddingHorizontal: spacing.md,
    paddingVertical: 12
  },
  questionChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1.5,
    borderRadius: spacing.radiusMd,
    paddingHorizontal: 12,
    paddingVertical: 8
  },
  urgent: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginHorizontal: spacing.screen,
    marginBottom: spacing.sm,
    padding: spacing.md,
    borderRadius: spacing.radiusMd
  },
  callChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderRadius: spacing.radiusFull,
    paddingHorizontal: 12,
    minHeight: 40
  },
  composer: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: spacing.sm,
    marginHorizontal: spacing.screen,
    marginBottom: 112,
    borderRadius: 24,
    borderWidth: 1.5,
    paddingLeft: spacing.md,
    paddingRight: 6,
    paddingVertical: 6
  },
  input: {
    flex: 1,
    fontFamily: fontFamilies.regular,
    fontSize: 16,
    maxHeight: 120,
    paddingVertical: 10
  },
  send: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center"
  }
});
