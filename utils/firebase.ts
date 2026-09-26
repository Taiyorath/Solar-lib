import { initializeApp, getApps, getApp, FirebaseApp } from "firebase/app";
import {
  getDatabase,
  ref,
  onValue,
  set,
  update,
  remove,
  Database,
  Unsubscribe,
} from "firebase/database";
import { getAnalytics, isSupported } from "firebase/analytics";
import { Resource } from "@/types";

export const firebaseConfig = {
  apiKey: "AIzaSyD0iKKv0I4irSCAdBjUhqu0PCXPoFcCw_0",
  authDomain: "libb-c5446.firebaseapp.com",
  projectId: "libb-c5446",
  storageBucket: "libb-c5446.firebasestorage.app",
  messagingSenderId: "807670225341",
  appId: "1:807670225341:web:d005b4211aa22cf490dad4",
  measurementId: "G-TE1XRP3ZT1",
  databaseURL:
    process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL ||
    "https://libb-c5446-default-rtdb.firebaseio.com",
};

// Singleton App & Database Initialization
let app: FirebaseApp;
let database: Database | null = null;

export function getFirebaseApp(): FirebaseApp {
  if (!app) {
    app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  }
  return app;
}

export function getRealtimeDb(): Database | null {
  if (typeof window === "undefined") return null;
  if (!database) {
    try {
      const fbApp = getFirebaseApp();
      database = getDatabase(fbApp, firebaseConfig.databaseURL);
    } catch (err) {
      console.warn("Firebase Realtime Database initialization failed:", err);
      database = null;
    }
  }
  return database;
}

// Initialize Analytics in browser if supported
if (typeof window !== "undefined") {
  isSupported()
    .then((supported) => {
      if (supported) {
        getAnalytics(getFirebaseApp());
      }
    })
    .catch(() => {
      // Analytics unsupported in this environment
    });
}

/**
 * Subscribe to real-time changes in the 'resources' collection.
 */
export function subscribeToResources(
  onData: (resources: Resource[]) => void,
  onError?: (err: Error) => void
): Unsubscribe | null {
  const db = getRealtimeDb();
  if (!db) {
    return null;
  }

  const resourcesRef = ref(db, "resources");
  const unsubscribe = onValue(
    resourcesRef,
    (snapshot) => {
      const val = snapshot.val();
      if (!val) {
        onData([]);
        return;
      }

      // Convert object map or array to clean Resource list
      let resourceList: Resource[] = [];
      if (Array.isArray(val)) {
        resourceList = val.filter(Boolean);
      } else if (typeof val === "object") {
        resourceList = Object.keys(val).map((key) => {
          const item = val[key];
          return {
            ...item,
            id: item.id || key,
          };
        });
      }

      // Sort by creation date descending
      resourceList.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );

      onData(resourceList);
    },
    (error) => {
      console.warn("Realtime Database sync error:", error);
      if (onError) onError(error);
    }
  );

  return unsubscribe;
}

/**
 * Save / Create a resource in Firebase Realtime Database
 */
export async function dbSaveResource(resource: Resource): Promise<void> {
  const db = getRealtimeDb();
  if (!db) throw new Error("Database not connected");

  const resourceRef = ref(db, `resources/${resource.id}`);
  await set(resourceRef, resource);
}

/**
 * Update an existing resource in Firebase Realtime Database
 */
export async function dbUpdateResource(
  id: string,
  updates: Partial<Resource>
): Promise<void> {
  const db = getRealtimeDb();
  if (!db) throw new Error("Database not connected");

  const resourceRef = ref(db, `resources/${id}`);
  await update(resourceRef, updates);
}

/**
 * Delete a resource from Firebase Realtime Database
 */
export async function dbDeleteResource(id: string): Promise<void> {
  const db = getRealtimeDb();
  if (!db) throw new Error("Database not connected");

  const resourceRef = ref(db, `resources/${id}`);
  await remove(resourceRef);
}

/**
 * Batch seed database with initial resources if empty
 */
export async function dbSeedInitialResources(initialList: Resource[]): Promise<void> {
  const db = getRealtimeDb();
  if (!db) return;

  const dataMap: Record<string, Resource> = {};
  initialList.forEach((r) => {
    dataMap[r.id] = r;
  });

  const resourcesRef = ref(db, "resources");
  await set(resourcesRef, dataMap);
}

/**
 * Listen to connection state
 */
export function subscribeToConnectionStatus(
  onChange: (connected: boolean) => void
): Unsubscribe | null {
  const db = getRealtimeDb();
  if (!db) return null;

  const connectedRef = ref(db, ".info/connected");
  return onValue(connectedRef, (snap) => {
    onChange(Boolean(snap.val()));
  });
}
