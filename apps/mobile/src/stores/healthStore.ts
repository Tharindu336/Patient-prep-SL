import { create } from "zustand";
import { EMPTY_HEALTH_DATA } from "@patientprep/shared";
import {
  Appointment,
  ConsultationSummary,
  DoctorQuestion,
  HealthData,
  Medication,
  SymptomEntry
} from "../types/health";
import { clearAllLocalData, loadHealthData, saveHealthData } from "../lib/localHealthStorage";

type ListKey = Exclude<keyof HealthData, "summaries">;
type Editable<T> = Partial<Omit<T, "id" | "createdAt">>;

type HealthStore = {
  uid: string | null;
  data: HealthData;
  isReady: boolean;
  /** Increments whenever local data is wiped, so views holding copies can reload. */
  wipeVersion: number;

  load: (uid: string) => Promise<void>;
  /** Clears this user's local data (health records + AI coach history). */
  reset: () => Promise<void>;
  /** Forget in-memory data on logout without touching storage. */
  unload: () => void;

  addSymptom: (entry: SymptomEntry) => Promise<void>;
  updateSymptom: (id: string, changes: Editable<SymptomEntry>) => Promise<void>;
  deleteSymptom: (id: string) => Promise<void>;
  addMedication: (entry: Medication) => Promise<void>;
  updateMedication: (id: string, changes: Editable<Medication>) => Promise<void>;
  deleteMedication: (id: string) => Promise<void>;
  addQuestion: (entry: DoctorQuestion) => Promise<void>;
  updateQuestion: (id: string, changes: Editable<DoctorQuestion>) => Promise<void>;
  deleteQuestion: (id: string) => Promise<void>;
  toggleQuestionAsked: (id: string) => Promise<void>;
  addAppointment: (entry: Appointment) => Promise<void>;
  updateAppointment: (id: string, changes: Editable<Appointment>) => Promise<void>;
  deleteAppointment: (id: string) => Promise<void>;
  addSummary: (entry: ConsultationSummary) => Promise<void>;
  deleteSummary: (id: string) => Promise<void>;
  clearSummaries: () => Promise<void>;

  preparationProgress: () => number;
};

const MAX_SUMMARIES = 10;

export const useHealthStore = create<HealthStore>((set, get) => {
  async function commit(updated: HealthData) {
    set({ data: updated });
    const { uid } = get();
    if (uid) await saveHealthData(uid, updated);
  }

  function add<K extends ListKey>(key: K) {
    return (entry: HealthData[K][number]) => {
      const { data } = get();
      return commit({ ...data, [key]: [entry, ...data[key]] });
    };
  }

  function update<K extends ListKey>(key: K) {
    return (id: string, changes: object) => {
      const { data } = get();
      const now = new Date().toISOString();
      return commit({
        ...data,
        [key]: (data[key] as Array<{ id: string }>).map((item) =>
          item.id === id ? { ...item, ...changes, updatedAt: now } : item
        )
      });
    };
  }

  function remove<K extends keyof HealthData>(key: K) {
    return (id: string) => {
      const { data } = get();
      return commit({
        ...data,
        [key]: (data[key] as Array<{ id: string }>).filter((item) => item.id !== id)
      });
    };
  }

  return {
    uid: null,
    data: EMPTY_HEALTH_DATA,
    isReady: false,
    wipeVersion: 0,

    load: async (uid) => {
      const data = await loadHealthData(uid);
      set({ uid, data, isReady: true });
    },

    reset: async () => {
      const { uid } = get();
      if (!uid) return;
      await clearAllLocalData(uid);
      set((state) => ({ data: EMPTY_HEALTH_DATA, wipeVersion: state.wipeVersion + 1 }));
    },

    unload: () => set({ uid: null, data: EMPTY_HEALTH_DATA, isReady: false }),

    addSymptom: add("symptoms"),
    updateSymptom: update("symptoms"),
    deleteSymptom: remove("symptoms"),
    addMedication: add("medications"),
    updateMedication: update("medications"),
    deleteMedication: remove("medications"),
    addQuestion: add("questions"),
    updateQuestion: update("questions"),
    deleteQuestion: remove("questions"),
    toggleQuestionAsked: async (id) => {
      const item = get().data.questions.find((question) => question.id === id);
      if (item) await update("questions")(id, { asked: !item.asked });
    },
    addAppointment: add("appointments"),
    updateAppointment: update("appointments"),
    deleteAppointment: remove("appointments"),

    addSummary: async (entry) => {
      const { data } = get();
      await commit({ ...data, summaries: [entry, ...data.summaries].slice(0, MAX_SUMMARIES) });
    },
    deleteSummary: remove("summaries"),
    clearSummaries: async () => {
      await commit({ ...get().data, summaries: [] });
    },

    preparationProgress: () => {
      const { appointments, symptoms, medications, questions } = get().data;
      return [appointments, symptoms, medications, questions].filter((list) => list.length > 0)
        .length * 25;
    }
  };
});
