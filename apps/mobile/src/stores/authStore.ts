import { create } from "zustand";
import {
  EmailAuthProvider,
  User,
  createUserWithEmailAndPassword,
  deleteUser,
  onAuthStateChanged,
  reauthenticateWithCredential,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile
} from "firebase/auth";
import { deleteDoc, doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db } from "../lib/firebase";
import { clearAllLocalData } from "../lib/localHealthStorage";
import { useHealthStore } from "./healthStore";

type AppUser = {
  uid: string;
  fullName: string;
  email: string;
};

type AuthStore = {
  user: AppUser | null;
  isLoading: boolean;
  hasCheckedAuth: boolean;

  listen: () => () => void;
  register: (fullName: string, email: string, password: string) => Promise<AppUser>;
  login: (email: string, password: string) => Promise<AppUser>;
  resetPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  /** Permanently deletes the Firebase account, its profile document and all local data. */
  deleteAccount: (password: string) => Promise<void>;
};

function fallbackUser(firebaseUser: User): AppUser {
  return {
    uid: firebaseUser.uid,
    fullName: firebaseUser.displayName ?? "User",
    email: firebaseUser.email ?? ""
  };
}

async function buildAppUser(firebaseUser: User): Promise<AppUser> {
  try {
    const snap = await getDoc(doc(db, "users", firebaseUser.uid));
    if (snap.exists()) {
      return { ...fallbackUser(firebaseUser), fullName: snap.data().fullName ?? "User" };
    }
  } catch {
    // Offline or rules error: fall back to the auth profile.
  }
  return fallbackUser(firebaseUser);
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  isLoading: false,
  hasCheckedAuth: false,

  listen: () =>
    onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        set({ user: null, hasCheckedAuth: true });
        return;
      }
      set({ user: await buildAppUser(firebaseUser), hasCheckedAuth: true });
    }),

  register: async (fullName, email, password) => {
    set({ isLoading: true });
    try {
      const credential = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(credential.user, { displayName: fullName }).catch(() => undefined);

      const now = new Date().toISOString();
      await setDoc(doc(db, "users", credential.user.uid), {
        fullName,
        email,
        language: "English",
        privacyAcceptedAt: now,
        createdAt: now
      });

      const appUser = { uid: credential.user.uid, fullName, email };
      set({ user: appUser, hasCheckedAuth: true });
      return appUser;
    } finally {
      set({ isLoading: false });
    }
  },

  login: async (email, password) => {
    set({ isLoading: true });
    try {
      const credential = await signInWithEmailAndPassword(auth, email, password);
      const appUser = await buildAppUser(credential.user);
      set({ user: appUser, hasCheckedAuth: true });
      return appUser;
    } finally {
      set({ isLoading: false });
    }
  },

  resetPassword: async (email) => {
    await sendPasswordResetEmail(auth, email);
  },

  logout: async () => {
    await signOut(auth);
    useHealthStore.getState().unload();
    set({ user: null });
  },

  deleteAccount: async (password) => {
    const current = auth.currentUser;
    if (!current?.email) throw new Error("Not signed in.");

    set({ isLoading: true });
    try {
      await reauthenticateWithCredential(
        current,
        EmailAuthProvider.credential(current.email, password)
      );
      const uid = current.uid;
      await deleteDoc(doc(db, "users", uid)).catch(() => undefined);
      await clearAllLocalData(uid);
      await deleteUser(current);
      useHealthStore.getState().unload();
      set({ user: null });
    } finally {
      set({ isLoading: false });
    }
  }
}));
