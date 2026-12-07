import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut as firebaseSignOut, 
  onAuthStateChanged, 
  User as FirebaseUser,
  Auth
} from 'firebase/auth';
import { 
  getDatabase, 
  ref, 
  update, 
  set,
  get, 
  onValue,
  remove,
  Database 
} from 'firebase/database';
import { 
  getFirestore, 
  doc, 
  setDoc, 
  getDoc, 
  deleteDoc,
  Firestore 
} from 'firebase/firestore';
import { CoachingPlan } from '../types';

export interface FirebaseCustomConfig {
  apiKey?: string;
  authDomain?: string;
  databaseURL?: string;
  projectId?: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId?: string;
  measurementId?: string;
}

// User-provided Firebase Project Configuration
export const DEFAULT_FIREBASE_CONFIG: FirebaseCustomConfig = {
  apiKey: "AIzaSyC9pgWG9eYGM5X4Zi4txyo6T-FMOrj6b4Q",
  authDomain: "fitnetheist-b553b.firebaseapp.com",
  projectId: "fitnetheist-b553b",
  storageBucket: "fitnetheist-b553b.firebasestorage.app",
  messagingSenderId: "841468936530",
  appId: "1:841468936530:web:fe4f479e3169fc024efa8b",
  measurementId: "G-RDBD7XJJET",
  databaseURL: "https://fitnetheist-b553b-default-rtdb.firebaseio.com"
};

// Storage key for custom user credentials if updated through UI
const LOCAL_FIREBASE_CONFIG_KEY = 'fitnetheist_firebase_config';

export const getSavedFirebaseConfig = (): FirebaseCustomConfig => {
  // 1. Check localStorage in case user modified credentials via the UI
  if (typeof window !== 'undefined') {
    try {
      const stored = localStorage.getItem(LOCAL_FIREBASE_CONFIG_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.apiKey) return parsed;
      }
    } catch {
      // ignore
    }
  }

  // 2. Check environment variables
  const metaEnv = ((import.meta as any).env || {}) as Record<string, string | undefined>;
  if (metaEnv.VITE_FIREBASE_API_KEY) {
    return {
      apiKey: metaEnv.VITE_FIREBASE_API_KEY,
      authDomain: metaEnv.VITE_FIREBASE_AUTH_DOMAIN || DEFAULT_FIREBASE_CONFIG.authDomain,
      databaseURL: metaEnv.VITE_FIREBASE_DATABASE_URL || DEFAULT_FIREBASE_CONFIG.databaseURL,
      projectId: metaEnv.VITE_FIREBASE_PROJECT_ID || DEFAULT_FIREBASE_CONFIG.projectId,
      storageBucket: metaEnv.VITE_FIREBASE_STORAGE_BUCKET || DEFAULT_FIREBASE_CONFIG.storageBucket,
      messagingSenderId: metaEnv.VITE_FIREBASE_MESSAGING_SENDER_ID || DEFAULT_FIREBASE_CONFIG.messagingSenderId,
      appId: metaEnv.VITE_FIREBASE_APP_ID || DEFAULT_FIREBASE_CONFIG.appId,
      measurementId: metaEnv.VITE_FIREBASE_MEASUREMENT_ID || DEFAULT_FIREBASE_CONFIG.measurementId
    };
  }

  // 3. Default to project credentials
  return DEFAULT_FIREBASE_CONFIG;
};

export const saveFirebaseConfigToStorage = (config: FirebaseCustomConfig) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(LOCAL_FIREBASE_CONFIG_KEY, JSON.stringify(config));
    window.location.reload();
  }
};

export const resetFirebaseConfigToDefault = () => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(LOCAL_FIREBASE_CONFIG_KEY);
    window.location.reload();
  }
};

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Database | null = null;
let firestore: Firestore | null = null;

export const initFirebase = () => {
  const config = getSavedFirebaseConfig();
  if (!config.apiKey || (!config.projectId && !config.databaseURL)) {
    return { isConfigured: false, app: null, auth: null, db: null, firestore: null };
  }

  try {
    if (!getApps().length) {
      app = initializeApp({
        apiKey: config.apiKey,
        authDomain: config.authDomain || `${config.projectId}.firebaseapp.com`,
        databaseURL: config.databaseURL || (config.projectId ? `https://${config.projectId}-default-rtdb.firebaseio.com` : undefined),
        projectId: config.projectId,
        storageBucket: config.storageBucket || `${config.projectId}.firebasestorage.app`,
        messagingSenderId: config.messagingSenderId,
        appId: config.appId,
        measurementId: config.measurementId
      });
    } else {
      app = getApp();
    }

    auth = getAuth(app);

    // Initialize Realtime Database
    try {
      db = getDatabase(app, config.databaseURL);
    } catch (e) {
      console.warn('Realtime Database init notice:', e);
    }

    // Project fitnetheist-b553b uses Firebase Realtime Database (RTDB) exclusively
    firestore = null;

    return { isConfigured: true, app, auth, db, firestore };
  } catch (err) {
    console.warn('Firebase initialization notice:', err);
    return { isConfigured: false, app: null, auth: null, db: null, firestore: null };
  }
};

// Auto initialize on module load
const initialized = initFirebase();
app = initialized.app;
auth = initialized.auth;
db = initialized.db;
firestore = initialized.firestore;

export { app, auth, db, firestore };

/**
 * Helper to strip undefined values which Firebase Realtime Database rejects
 */
const cleanFirebasePayload = <T>(obj: T): T => {
  try {
    return JSON.parse(JSON.stringify(obj));
  } catch {
    return obj;
  }
};

/**
 * Authentication methods with Google OAuth & Email/Password
 */
export const signInWithGoogle = async () => {
  if (!auth) {
    initFirebase();
  }
  if (!auth) throw new Error('Firebase Auth is not initialized.');
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  try {
    return await signInWithPopup(auth, provider);
  } catch (err: any) {
    // If popup was blocked in iframe, suggest opening in new tab
    if (err?.code === 'auth/popup-blocked') {
      throw new Error('Google Sign-In popup was blocked by your browser. Please allow popups or open this app in a new tab.');
    }
    throw err;
  }
};

export const signInWithEmail = async (email: string, pass: string) => {
  if (!auth) initFirebase();
  if (!auth) throw new Error('Firebase Auth is not configured.');
  return await signInWithEmailAndPassword(auth, email, pass);
};

export const registerWithEmail = async (email: string, pass: string) => {
  if (!auth) initFirebase();
  if (!auth) throw new Error('Firebase Auth is not configured.');
  return await createUserWithEmailAndPassword(auth, email, pass);
};

export const logoutFirebase = async () => {
  if (auth) {
    await firebaseSignOut(auth);
  }
};

export const onAuthChange = (callback: (user: FirebaseUser | null) => void) => {
  if (!auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
};

/**
 * Realtime Database & Firestore Synchronization
 */
export const syncUserDataToRealtimeDb = async (userId: string, data: Record<string, any>) => {
  const payload = cleanFirebasePayload({
    ...data,
    lastUpdatedAt: new Date().toISOString()
  });

  // 1. Try Realtime Database
  if (db) {
    try {
      const userRef = ref(db, `athletes/${userId}`);
      await update(userRef, payload);
    } catch (err) {
      console.warn('Notice syncing to Realtime Database:', err);
    }
  }

  // 2. Mirror to Firestore as well
  if (firestore) {
    try {
      const athleteDoc = doc(firestore, 'athletes', userId);
      await setDoc(athleteDoc, payload, { merge: true });
    } catch (err) {
      console.warn('Notice syncing to Firestore:', err);
    }
  }

  // 3. Update localStorage fallback
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(`fitnetheist_profile_${userId}`, JSON.stringify(payload));
    } catch {
      // ignore
    }
  }
};

export const getUserDataFromRealtimeDb = async (userId: string) => {
  // 1. Try Realtime Database first
  if (db) {
    try {
      const userRef = ref(db, `athletes/${userId}`);
      const snapshot = await get(userRef);
      if (snapshot.exists()) {
        return snapshot.val();
      }
    } catch (err) {
      console.warn('Notice reading from Realtime Database:', err);
    }
  }

  // 2. Try Firestore
  if (firestore) {
    try {
      const athleteDoc = doc(firestore, 'athletes', userId);
      const snap = await getDoc(athleteDoc);
      if (snap.exists()) {
        return snap.data();
      }
    } catch (err) {
      console.warn('Notice reading from Firestore:', err);
    }
  }

  // 3. Try localStorage cache
  if (typeof window !== 'undefined') {
    try {
      const stored = localStorage.getItem(`fitnetheist_profile_${userId}`);
      if (stored) return JSON.parse(stored);
    } catch {
      // ignore
    }
  }

  return null;
};

/**
 * Realtime Database All Athletes / User Logins Listener
 */
export const listenToRealtimeAthletes = (callback: (athletes: any[]) => void) => {
  if (!db) {
    return () => {};
  }

  try {
    const athletesRef = ref(db, 'athletes');
    const unsubscribe = onValue(athletesRef, (snapshot) => {
      if (snapshot.exists()) {
        const val = snapshot.val();
        const athletesList = Object.keys(val).map(key => {
          const item = val[key];
          const profile = item.profile || item;
          return {
            id: key,
            ...item,
            ...profile,
            userId: key
          };
        });
        callback(athletesList);
      } else {
        callback([]);
      }
    }, (error) => {
      console.warn('Realtime Database athletes listener notice:', error);
    });

    return () => {
      if (typeof unsubscribe === 'function') {
        unsubscribe();
      }
    };
  } catch (err) {
    console.warn('Could not attach realtime athletes listener:', err);
    return () => {};
  }
};

/**
 * Realtime Database Leads Synchronization
 */
export const saveLeadToRealtimeDb = async (lead: Record<string, any>) => {
  if (!lead || !lead.id) return;

  const payload = cleanFirebasePayload({
    ...lead,
    lastSyncedAt: new Date().toISOString()
  });

  // 1. Push / set into Realtime Database
  if (db) {
    try {
      const leadRef = ref(db, `leads/${lead.id}`);
      await set(leadRef, payload);
    } catch (err) {
      console.warn('Realtime Database lead sync notice:', err);
    }
  }

  // 2. Mirror into Firestore
  if (firestore) {
    try {
      const leadDoc = doc(firestore, 'leads', lead.id);
      await setDoc(leadDoc, payload, { merge: true });
    } catch (err) {
      console.warn('Firestore lead sync notice:', err);
    }
  }
};

export const deleteLeadFromRealtimeDb = async (leadId: string) => {
  if (!leadId) return;
  if (db) {
    try {
      const leadRef = ref(db, `leads/${leadId}`);
      await remove(leadRef);
    } catch (err) {
      console.warn('Realtime Database lead delete notice:', err);
    }
  }
};

export const listenToRealtimeLeads = (callback: (leads: any[]) => void) => {
  if (!db) {
    return () => {};
  }

  try {
    const leadsRef = ref(db, 'leads');
    const unsubscribe = onValue(leadsRef, (snapshot) => {
      if (snapshot.exists()) {
        const val = snapshot.val();
        const leadsList = Object.keys(val).map(key => ({
          ...val[key],
          id: val[key].id || key
        }));
        callback(leadsList);
      } else {
        callback([]);
      }
    }, (error) => {
      console.warn('Realtime Database leads listener notice:', error);
    });

    return () => {
      // Unsubscribe callback
      if (typeof unsubscribe === 'function') {
        unsubscribe();
      }
    };
  } catch (err) {
    console.warn('Could not attach realtime leads listener:', err);
    return () => {};
  }
};

/**
 * Realtime Database Customer Synchronization
 */
export const saveCustomerToRealtimeDb = async (customer: Record<string, any>) => {
  if (!customer || !customer.id) return;

  const payload = cleanFirebasePayload({
    ...customer,
    lastSyncedAt: new Date().toISOString()
  });

  if (db) {
    try {
      const custRef = ref(db, `customers/${customer.id}`);
      await set(custRef, payload);
    } catch (err) {
      console.warn('Realtime Database customer sync notice:', err);
    }
  }

  if (firestore) {
    try {
      const custDoc = doc(firestore, 'customers', customer.id);
      await setDoc(custDoc, payload, { merge: true });
    } catch (err) {
      console.warn('Firestore customer sync notice:', err);
    }
  }
};

export const listenToRealtimeCustomers = (callback: (customers: any[]) => void) => {
  if (!db) {
    return () => {};
  }

  try {
    const custRef = ref(db, 'customers');
    const unsubscribe = onValue(custRef, (snapshot) => {
      if (snapshot.exists()) {
        const val = snapshot.val();
        const custList = Object.keys(val).map(key => ({
          ...val[key],
          id: val[key].id || key
        }));
        callback(custList);
      } else {
        callback([]);
      }
    }, (error) => {
      console.warn('Realtime Database customers listener notice:', error);
    });

    return () => {
      if (typeof unsubscribe === 'function') {
        unsubscribe();
      }
    };
  } catch (err) {
    console.warn('Could not attach realtime customers listener:', err);
    return () => {};
  }
};

/**
 * Realtime Database Diet Plans & Daily Calorie Tracking Synchronization
 */
export const saveDietPlanToRealtimeDb = async (userId: string, dietPlan: Record<string, any>) => {
  if (!dietPlan) return;
  const payload = cleanFirebasePayload({
    ...dietPlan,
    userId: userId || 'anonymous',
    generatedAt: new Date().toISOString()
  });

  if (db) {
    try {
      const planRef = ref(db, `dietPlans/${userId}`);
      await set(planRef, payload);
    } catch (err) {
      console.warn('Realtime Database diet plan sync notice:', err);
    }
  }

  if (firestore) {
    try {
      const planDoc = doc(firestore, 'dietPlans', userId);
      await setDoc(planDoc, payload, { merge: true });
    } catch (err) {
      console.warn('Firestore diet plan sync notice:', err);
    }
  }
};

export const getDietPlanFromRealtimeDb = async (userId: string) => {
  if (!userId) return null;
  if (db) {
    try {
      const planRef = ref(db, `dietPlans/${userId}`);
      const snap = await get(planRef);
      if (snap.exists()) return snap.val();
    } catch (e) {}
  }
  return null;
};

export const saveCustomDietPlanToRealtimeDb = async (dietPlan: Record<string, any>) => {
  if (!dietPlan || !dietPlan.id) return;
  const payload = cleanFirebasePayload({
    ...dietPlan,
    lastSyncedAt: new Date().toISOString()
  });
  if (db) {
    try {
      const dRef = ref(db, `customDietPlans/${dietPlan.id}`);
      await set(dRef, payload);
    } catch (err) {
      console.warn('Realtime Database custom diet plan sync notice:', err);
    }
  }
};

export const deleteCustomDietPlanFromRealtimeDb = async (dietPlanId: string) => {
  if (!dietPlanId) return;
  if (db) {
    try {
      const dRef = ref(db, `customDietPlans/${dietPlanId}`);
      await remove(dRef);
    } catch (err) {
      console.warn('Realtime Database custom diet plan deletion notice:', err);
    }
  }
};

export const listenToRealtimeCustomDietPlans = (callback: (dietPlans: any[]) => void) => {
  if (!db) return () => {};
  try {
    const dRef = ref(db, 'customDietPlans');
    const unsubscribe = onValue(dRef, (snapshot) => {
      if (snapshot.exists()) {
        const val = snapshot.val();
        const list = Object.keys(val).map(key => ({ ...val[key], id: val[key].id || key }));
        callback(list);
      } else {
        callback([]);
      }
    });
    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  } catch (e) {
    return () => {};
  }
};

export const saveDailyDietTrackingToRealtimeDb = async (clientId: string, dateStr: string, record: Record<string, any>) => {
  if (!clientId || !dateStr || !record) return;
  const payload = cleanFirebasePayload({
    ...record,
    clientId,
    date: dateStr,
    updatedAt: new Date().toISOString()
  });
  if (db) {
    try {
      const trackRef = ref(db, `dailyDietTracking/${clientId}/${dateStr}`);
      await set(trackRef, payload);
    } catch (err) {
      console.warn('Realtime Database daily diet tracking sync notice:', err);
    }
  }
};

export const listenToDailyDietTracking = (callback: (recordsByClient: Record<string, Record<string, any>>) => void) => {
  if (!db) return () => {};
  try {
    const trackRef = ref(db, 'dailyDietTracking');
    const unsubscribe = onValue(trackRef, (snapshot) => {
      if (snapshot.exists()) {
        callback(snapshot.val() || {});
      } else {
        callback({});
      }
    });
    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  } catch (e) {
    return () => {};
  }
};

/**
 * Realtime Database Workout Plans Synchronization
 */
export const saveWorkoutPlanToRealtimeDb = async (userId: string, workoutPlan: Record<string, any>) => {
  if (!workoutPlan) return;
  const payload = cleanFirebasePayload({
    ...workoutPlan,
    userId: userId || 'anonymous',
    generatedAt: new Date().toISOString()
  });

  if (db) {
    try {
      const workoutRef = ref(db, `workoutPlans/${userId}`);
      await set(workoutRef, payload);
    } catch (err) {
      console.warn('Realtime Database workout plan sync notice:', err);
    }
  }

  if (firestore) {
    try {
      const workoutDoc = doc(firestore, 'workoutPlans', userId);
      await setDoc(workoutDoc, payload, { merge: true });
    } catch (err) {
      console.warn('Firestore workout plan sync notice:', err);
    }
  }
};

export const getWorkoutPlanFromRealtimeDb = async (userId: string) => {
  if (!userId) return null;
  if (db) {
    try {
      const workoutRef = ref(db, `workoutPlans/${userId}`);
      const snap = await get(workoutRef);
      if (snap.exists()) return snap.val();
    } catch (e) {}
  }
  return null;
};

export const listenToRealtimeWorkoutPlans = (callback: (workoutPlans: any[]) => void) => {
  if (!db) return () => {};
  try {
    const workoutRef = ref(db, 'workoutPlans');
    const unsubscribe = onValue(workoutRef, (snapshot) => {
      if (snapshot.exists()) {
        const val = snapshot.val();
        const plansList = Object.keys(val).map(key => ({ ...val[key], id: val[key].id || key }));
        callback(plansList);
      } else {
        callback([]);
      }
    });
    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  } catch (e) {
    return () => {};
  }
};

export const saveCustomWorkoutToRealtimeDb = async (workout: Record<string, any>) => {
  if (!workout || !workout.id) return;
  const payload = {
    ...workout,
    lastSyncedAt: new Date().toISOString()
  };
  if (db) {
    try {
      const wRef = ref(db, `workouts/${workout.id}`);
      await set(wRef, payload);
    } catch (err) {
      console.warn('Realtime Database workout sync notice:', err);
    }
  }
  if (firestore) {
    try {
      const wDoc = doc(firestore, 'workouts', workout.id);
      await setDoc(wDoc, payload, { merge: true });
    } catch (err) {
      console.warn('Firestore workout sync notice:', err);
    }
  }
};

export const deleteCustomWorkoutFromRealtimeDb = async (workoutId: string) => {
  if (!workoutId) return;
  if (db) {
    try {
      const wRef = ref(db, `workouts/${workoutId}`);
      await remove(wRef);
    } catch (err) {
      console.warn('Realtime Database workout deletion notice:', err);
    }
  }
  if (firestore) {
    try {
      const wDoc = doc(firestore, 'workouts', workoutId);
      await deleteDoc(wDoc);
    } catch (err) {
      console.warn('Firestore workout deletion notice:', err);
    }
  }
};

export const listenToRealtimeWorkouts = (callback: (workouts: any[]) => void) => {
  if (!db) return () => {};
  try {
    const wRef = ref(db, 'workouts');
    const unsubscribe = onValue(wRef, (snapshot) => {
      if (snapshot.exists()) {
        const val = snapshot.val();
        const list = Object.keys(val).map(key => ({ ...val[key], id: val[key].id || key }));
        callback(list);
      } else {
        callback([]);
      }
    });
    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  } catch (e) {
    return () => {};
  }
};

/**
 * Realtime Database Invoices Synchronization
 */
export const saveInvoiceToRealtimeDb = async (invoice: Record<string, any>) => {
  if (!invoice || !invoice.id) return;
  const payload = {
    ...invoice,
    lastSyncedAt: new Date().toISOString()
  };
  if (db) {
    try {
      const invRef = ref(db, `invoices/${invoice.id}`);
      await set(invRef, payload);
    } catch (err) {
      console.warn('Realtime Database invoice sync notice:', err);
    }
  }
  if (firestore) {
    try {
      const invDoc = doc(firestore, 'invoices', invoice.id);
      await setDoc(invDoc, payload, { merge: true });
    } catch (err) {
      console.warn('Firestore invoice sync notice:', err);
    }
  }
};

export const deleteInvoiceFromRealtimeDb = async (invoiceId: string) => {
  if (!invoiceId) return;
  if (db) {
    try {
      const invRef = ref(db, `invoices/${invoiceId}`);
      await remove(invRef);
    } catch (err) {
      console.warn('Realtime Database invoice deletion notice:', err);
    }
  }
  if (firestore) {
    try {
      const invDoc = doc(firestore, 'invoices', invoiceId);
      await deleteDoc(invDoc);
    } catch (err) {
      console.warn('Firestore invoice deletion notice:', err);
    }
  }
};

export const listenToRealtimeInvoices = (callback: (invoices: any[]) => void) => {
  if (!db) return () => {};
  try {
    const invRef = ref(db, 'invoices');
    const unsubscribe = onValue(invRef, (snapshot) => {
      if (snapshot.exists()) {
        const val = snapshot.val();
        const list = Object.keys(val).map(key => ({ ...val[key], id: val[key].id || key }));
        callback(list);
      } else {
        callback([]);
      }
    });
    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  } catch (e) {
    return () => {};
  }
};

/**
 * Realtime Database Calorie Target Calculations
 */
export const saveCalorieCalculationToRealtimeDb = async (userId: string, calculation: Record<string, any>) => {
  if (!calculation) return;
  const payload = {
    ...calculation,
    userId: userId || 'anonymous',
    calculatedAt: new Date().toISOString()
  };

  if (db) {
    try {
      const calcRef = ref(db, `calorieCalculations/${userId}`);
      await set(calcRef, payload);
    } catch (err) {
      console.warn('Realtime Database calorie target sync notice:', err);
    }
  }
};

/**
 * Realtime Database Daily Logs & Tracking
 */
export const saveDailyLogToRealtimeDb = async (userId: string, log: Record<string, any>) => {
  if (!log || !log.id) return;
  if (db) {
    try {
      const logRef = ref(db, `dailyLogs/${userId}/${log.id}`);
      await set(logRef, log);
    } catch (err) {
      console.warn('Realtime Database daily log sync notice:', err);
    }
  }
};

export const listenToUserDailyLogs = (userId: string, callback: (logs: any[]) => void) => {
  if (!db || !userId) return () => {};
  try {
    const logsRef = ref(db, `dailyLogs/${userId}`);
    const unsubscribe = onValue(logsRef, (snapshot) => {
      if (snapshot.exists()) {
        const val = snapshot.val();
        const logsList = Object.keys(val).map(key => ({ ...val[key], id: val[key].id || key }));
        callback(logsList);
      } else {
        callback([]);
      }
    });
    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  } catch (e) {
    return () => {};
  }
};

/**
 * Realtime Database Community Posts & Interactions
 */
export const saveCommunityPostToRealtimeDb = async (post: Record<string, any>) => {
  if (!post || !post.id) return;
  if (db) {
    try {
      const postRef = ref(db, `communityPosts/${post.id}`);
      await set(postRef, post);
    } catch (err) {
      console.warn('Realtime Database post sync notice:', err);
    }
  }
};

export const listenToCommunityPosts = (callback: (posts: any[]) => void) => {
  if (!db) return () => {};
  try {
    const postsRef = ref(db, 'communityPosts');
    const unsubscribe = onValue(postsRef, (snapshot) => {
      if (snapshot.exists()) {
        const val = snapshot.val();
        const postsList = Object.keys(val).map(key => ({ ...val[key], id: val[key].id || key }));
        callback(postsList);
      } else {
        callback([]);
      }
    });
    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  } catch (e) {
    return () => {};
  }
};

/**
 * Realtime Database Exercise Database & Form Video Synchronization
 */
export const saveExerciseDatabaseToRealtimeDb = async (exercises: any[]) => {
  if (!exercises || !Array.isArray(exercises)) return;
  if (db) {
    try {
      const exercisesRef = ref(db, 'exercisesLibrary');
      const dataObj: Record<string, any> = {};
      exercises.forEach(ex => {
        if (ex && ex.id) dataObj[ex.id] = ex;
      });
      await set(exercisesRef, dataObj);
    } catch (err) {
      console.warn('Realtime Database exercises sync notice:', err);
    }
  }
};

export const saveSingleExerciseToRealtimeDb = async (exercise: any) => {
  if (!exercise || !exercise.id) return;
  if (db) {
    try {
      const exRef = ref(db, `exercisesLibrary/${exercise.id}`);
      await set(exRef, exercise);
    } catch (err) {
      console.warn('Realtime Database exercise sync notice:', err);
    }
  }
};

export const deleteSingleExerciseFromRealtimeDb = async (exerciseId: string) => {
  if (!exerciseId) return;
  if (db) {
    try {
      const exRef = ref(db, `exercisesLibrary/${exerciseId}`);
      await remove(exRef);
    } catch (err) {}
  }
};

export const listenToRealtimeExercises = (callback: (exercises: any[]) => void) => {
  if (!db) return () => {};
  try {
    const exercisesRef = ref(db, 'exercisesLibrary');
    const unsubscribe = onValue(exercisesRef, (snapshot) => {
      if (snapshot.exists()) {
        const val = snapshot.val();
        const list = Object.keys(val).map(key => ({ ...val[key], id: val[key].id || key }));
        callback(list);
      } else {
        callback([]);
      }
    });
    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  } catch (e) {
    return () => {};
  }
};

/**
 * Realtime Database Food & Nutrition Database Synchronization
 */
export const saveFoodDatabaseToRealtimeDb = async (foods: any[]) => {
  if (!foods || !Array.isArray(foods)) return;
  if (db) {
    try {
      const foodsRef = ref(db, 'foodDatabase');
      const dataObj: Record<string, any> = {};
      foods.forEach(f => {
        if (f && f.id) dataObj[f.id] = f;
      });
      await set(foodsRef, dataObj);
    } catch (err) {
      console.warn('Realtime Database food database sync notice:', err);
    }
  }
};

export const saveSingleFoodToRealtimeDb = async (food: any) => {
  if (!food || !food.id) return;
  if (db) {
    try {
      const foodRef = ref(db, `foodDatabase/${food.id}`);
      await set(foodRef, food);
    } catch (err) {}
  }
};

export const deleteSingleFoodFromRealtimeDb = async (foodId: string) => {
  if (!foodId) return;
  if (db) {
    try {
      const foodRef = ref(db, `foodDatabase/${foodId}`);
      await remove(foodRef);
    } catch (err) {}
  }
};

export const listenToRealtimeFoods = (callback: (foods: any[]) => void) => {
  if (!db) return () => {};
  try {
    const foodsRef = ref(db, 'foodDatabase');
    const unsubscribe = onValue(foodsRef, (snapshot) => {
      if (snapshot.exists()) {
        const val = snapshot.val();
        const list = Object.keys(val).map(key => ({ ...val[key], id: val[key].id || key }));
        callback(list);
      } else {
        callback([]);
      }
    });
    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  } catch (e) {
    return () => {};
  }
};

/**
 * Realtime Database CMS Synchronization
 */
export const saveCMSPagesToRealtimeDb = async (pages: any[]) => {
  if (!pages || !Array.isArray(pages)) return;
  if (db) {
    try {
      const pagesRef = ref(db, 'cmsPages');
      const dataObj: Record<string, any> = {};
      pages.forEach(p => {
        if (p && p.id) dataObj[p.id] = p;
      });
      await set(pagesRef, dataObj);
    } catch (err) {}
  }
};

export const listenToRealtimeCMSPages = (callback: (pages: any[]) => void) => {
  if (!db) return () => {};
  try {
    const pagesRef = ref(db, 'cmsPages');
    const unsubscribe = onValue(pagesRef, (snapshot) => {
      if (snapshot.exists()) {
        const val = snapshot.val();
        const list = Object.keys(val).map(key => ({ ...val[key], id: val[key].id || key }));
        callback(list);
      } else {
        callback([]);
      }
    });
    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  } catch (e) {
    return () => {};
  }
};

/**
 * ========================================================
 * REALTIME DATABASE: COACHING PLANS & RATE CARDS
 * ========================================================
 */
export const saveAllPlansToRealtimeDb = async (plans: CoachingPlan[]) => {
  if (!plans || !Array.isArray(plans)) return;
  if (db) {
    try {
      const plansRef = ref(db, 'coachingPlans');
      const dataObj: Record<string, CoachingPlan> = {};
      plans.forEach((p, idx) => {
        if (p && p.id) {
          dataObj[p.id] = {
            ...p,
            order: p.order ?? idx,
            updatedAt: new Date().toISOString()
          };
        }
      });
      await set(plansRef, dataObj);
    } catch (err) {
      console.warn('Realtime Database plans sync notice:', err);
    }
  }
};

export const saveSinglePlanToRealtimeDb = async (plan: CoachingPlan) => {
  if (!plan || !plan.id) return;
  if (db) {
    try {
      const planRef = ref(db, `coachingPlans/${plan.id}`);
      await set(planRef, {
        ...plan,
        updatedAt: new Date().toISOString()
      });
    } catch (err) {
      console.warn('Realtime Database single plan save notice:', err);
    }
  }
};

export const deleteSinglePlanFromRealtimeDb = async (planId: string) => {
  if (!planId) return;
  if (db) {
    try {
      const planRef = ref(db, `coachingPlans/${planId}`);
      await remove(planRef);
    } catch (err) {
      console.warn('Realtime Database single plan delete notice:', err);
    }
  }
};

export const listenToRealtimePlans = (callback: (plans: CoachingPlan[]) => void) => {
  if (!db) return () => {};
  try {
    const plansRef = ref(db, 'coachingPlans');
    const unsubscribe = onValue(plansRef, (snapshot) => {
      if (snapshot.exists()) {
        const val = snapshot.val();
        let list: CoachingPlan[] = [];
        if (Array.isArray(val)) {
          list = val.filter(Boolean);
        } else if (typeof val === 'object' && val !== null) {
          list = Object.keys(val).map(key => ({
            ...val[key],
            id: val[key].id || key
          }));
        }
        list.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        callback(list);
      } else {
        callback([]);
      }
    }, (error) => {
      console.warn('Realtime Database plans subscription notice:', error);
    });
    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  } catch (e) {
    return () => {};
  }
};

/**
 * ========================================================
 * REALTIME DATABASE & FIRESTORE: COACHING CONSENT FORMS
 * ========================================================
 */
export interface CoachingConsentRecord {
  id: string;
  clientName: string;
  clientAge?: string;
  clientPhone: string;
  clientEmail?: string;
  program: '21_DAYS' | '3_MONTHS' | '6_MONTHS' | string;
  programPrice: string;
  pauseAllowance: string;
  startDate: string;
  medicalConditions?: string;
  medications?: string;
  allergies?: string;
  injuries?: string;
  emergencyContact?: string;
  emergencyRelationship?: string;
  emergencyPhone?: string;
  declarations?: {
    healthMedical: boolean;
    exerciseRisk: boolean;
    nutritionConsent: boolean;
    clientResponsibilities: boolean;
    strictNoRefund: boolean;
    pausePolicyAccepted: boolean;
    virtualTerms?: boolean;
    onlineTerms?: boolean;
    proprietaryMaterial?: boolean;
    privacyAcknowledged?: boolean;
  };
  signatureText: string;
  signaturePlace: string;
  signedAt: string;
  status: 'SIGNED' | 'VERIFIED' | 'REVIEWED';
  verifiedAt?: string;
  coachNotes?: string;
  lastSyncedAt?: string;
}

export const saveConsentFormToRealtimeDb = async (consent: CoachingConsentRecord) => {
  if (!consent || !consent.id) return;
  const payload = cleanFirebasePayload({
    ...consent,
    lastSyncedAt: new Date().toISOString()
  });

  // 1. Push to Firebase Realtime Database
  if (db) {
    try {
      const consentRef = ref(db, `consent_forms/${consent.id}`);
      await set(consentRef, payload);
    } catch (err) {
      console.warn('Realtime Database consent form sync notice:', err);
    }
  }

  // 2. Mirror to Firestore
  if (firestore) {
    try {
      const consentDoc = doc(firestore, 'consent_forms', consent.id);
      await setDoc(consentDoc, payload, { merge: true });
    } catch (err) {
      console.warn('Firestore consent form sync notice:', err);
    }
  }

  // 3. Fallback localStorage array
  if (typeof window !== 'undefined') {
    try {
      const existing = localStorage.getItem('fitnetheist_consent_forms');
      let list: CoachingConsentRecord[] = existing ? JSON.parse(existing) : [];
      const idx = list.findIndex(c => c.id === consent.id);
      if (idx >= 0) {
        list[idx] = payload;
      } else {
        list.unshift(payload);
      }
      localStorage.setItem('fitnetheist_consent_forms', JSON.stringify(list));
      localStorage.setItem('fitnetheist_signed_coaching_consent', JSON.stringify(payload));
    } catch (err) {}
  }
};

export const listenToRealtimeConsentForms = (callback: (forms: CoachingConsentRecord[]) => void) => {
  if (!db) {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('fitnetheist_consent_forms');
        if (stored) callback(JSON.parse(stored));
      } catch {}
    }
    return () => {};
  }

  try {
    const consentRef = ref(db, 'consent_forms');
    const unsubscribe = onValue(consentRef, (snapshot) => {
      if (snapshot.exists()) {
        const val = snapshot.val();
        const list = Object.keys(val).map(key => ({
          ...val[key],
          id: val[key].id || key
        })).sort((a, b) => new Date(b.signedAt || b.lastSyncedAt || 0).getTime() - new Date(a.signedAt || a.lastSyncedAt || 0).getTime());
        
        callback(list);

        if (typeof window !== 'undefined') {
          try {
            localStorage.setItem('fitnetheist_consent_forms', JSON.stringify(list));
          } catch {}
        }
      } else {
        if (typeof window !== 'undefined') {
          try {
            const stored = localStorage.getItem('fitnetheist_consent_forms');
            if (stored) {
              callback(JSON.parse(stored));
              return;
            }
          } catch {}
        }
        callback([]);
      }
    }, (error) => {
      console.warn('Realtime Database consent forms listener notice:', error);
      if (typeof window !== 'undefined') {
        try {
          const stored = localStorage.getItem('fitnetheist_consent_forms');
          if (stored) callback(JSON.parse(stored));
        } catch {}
      }
    });

    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  } catch (err) {
    console.warn('Could not attach realtime consent forms listener:', err);
    return () => {};
  }
};

export const updateConsentFormStatusInRealtimeDb = async (
  consentId: string, 
  status: 'SIGNED' | 'VERIFIED' | 'REVIEWED', 
  coachNotes?: string
) => {
  if (!consentId) return;
  const updates: Record<string, any> = {
    status,
    verifiedAt: new Date().toISOString(),
    lastSyncedAt: new Date().toISOString()
  };
  if (coachNotes !== undefined) {
    updates.coachNotes = coachNotes;
  }

  if (db) {
    try {
      const consentRef = ref(db, `consent_forms/${consentId}`);
      await update(consentRef, updates);
    } catch (err) {
      console.warn('Realtime Database update consent status notice:', err);
    }
  }

  if (firestore) {
    try {
      const consentDoc = doc(firestore, 'consent_forms', consentId);
      await setDoc(consentDoc, updates, { merge: true });
    } catch (err) {
      console.warn('Firestore update consent status notice:', err);
    }
  }

  if (typeof window !== 'undefined') {
    try {
      const existing = localStorage.getItem('fitnetheist_consent_forms');
      if (existing) {
        const list: CoachingConsentRecord[] = JSON.parse(existing);
        const updatedList = list.map(c => c.id === consentId ? { ...c, ...updates } : c);
        localStorage.setItem('fitnetheist_consent_forms', JSON.stringify(updatedList));
      }
    } catch {}
  }
};

export const deleteConsentFormFromRealtimeDb = async (consentId: string) => {
  if (!consentId) return;
  if (db) {
    try {
      const consentRef = ref(db, `consent_forms/${consentId}`);
      await remove(consentRef);
    } catch (err) {
      console.warn('Realtime Database consent form remove notice:', err);
    }
  }

  if (firestore) {
    try {
      const consentDoc = doc(firestore, 'consent_forms', consentId);
      await deleteDoc(consentDoc);
    } catch (err) {
      console.warn('Firestore consent form delete notice:', err);
    }
  }

  if (typeof window !== 'undefined') {
    try {
      const existing = localStorage.getItem('fitnetheist_consent_forms');
      if (existing) {
        const list: CoachingConsentRecord[] = JSON.parse(existing);
        const filtered = list.filter(c => c.id !== consentId);
        localStorage.setItem('fitnetheist_consent_forms', JSON.stringify(filtered));
      }
    } catch {}
  }
};

/**
 * ========================================================
 * REALTIME DATABASE: TESTIMONIALS & REVIEWS
 * ========================================================
 */
export const saveTestimonialToRealtimeDb = async (testimonial: Record<string, any>) => {
  if (!testimonial || !testimonial.id) return;
  if (db) {
    try {
      const tRef = ref(db, `testimonials/${testimonial.id}`);
      await set(tRef, {
        ...testimonial,
        updatedAt: Date.now()
      });
    } catch (err) {
      console.warn('Realtime Database testimonial save notice:', err);
    }
  }
  if (typeof window !== 'undefined') {
    try {
      const existing = localStorage.getItem('fitnetheist_testimonials');
      const list: any[] = existing ? JSON.parse(existing) : [];
      const idx = list.findIndex(t => t.id === testimonial.id);
      if (idx >= 0) list[idx] = testimonial;
      else list.unshift(testimonial);
      localStorage.setItem('fitnetheist_testimonials', JSON.stringify(list));
    } catch {}
  }
};

export const deleteTestimonialFromRealtimeDb = async (testimonialId: string) => {
  if (!testimonialId) return;
  if (db) {
    try {
      const tRef = ref(db, `testimonials/${testimonialId}`);
      await remove(tRef);
    } catch (err) {
      console.warn('Realtime Database testimonial remove notice:', err);
    }
  }
  if (typeof window !== 'undefined') {
    try {
      const existing = localStorage.getItem('fitnetheist_testimonials');
      if (existing) {
        const list: any[] = JSON.parse(existing);
        const filtered = list.filter(t => t.id !== testimonialId);
        localStorage.setItem('fitnetheist_testimonials', JSON.stringify(filtered));
      }
    } catch {}
  }
};

export const listenToRealtimeTestimonials = (callback: (testimonials: any[]) => void) => {
  if (!db) return () => {};
  try {
    const tRef = ref(db, 'testimonials');
    const unsubscribe = onValue(tRef, (snapshot) => {
      if (snapshot.exists()) {
        const val = snapshot.val();
        const list = Object.keys(val).map(key => ({ ...val[key], id: val[key].id || key }));
        callback(list);
      } else {
        callback([]);
      }
    });
    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  } catch (e) {
    return () => {};
  }
};

