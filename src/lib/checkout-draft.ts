const DB_NAME = "facecard-click-checkout-draft";
const DB_VERSION = 1;
const STORE_NAME = "drafts";
const SELFIE_KEY = "latest-selfie";

interface StoredSelfieDraft {
  id: typeof SELFIE_KEY;
  blob: Blob;
  name: string;
  type: string;
  lastModified: number;
  updatedAt: number;
}

function openDraftDb(): Promise<IDBDatabase> {
  if (typeof indexedDB === "undefined") {
    return Promise.reject(new Error("IndexedDB is not available"));
  }

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Failed to open checkout draft database"));
  });
}

function waitForTransaction(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error("IndexedDB transaction failed"));
    transaction.onabort = () => reject(transaction.error ?? new Error("IndexedDB transaction aborted"));
  });
}

export async function saveSelfieDraft(file: File): Promise<void> {
  const db = await openDraftDb();
  try {
    const transaction = db.transaction(STORE_NAME, "readwrite");
    transaction.objectStore(STORE_NAME).put({
      id: SELFIE_KEY,
      blob: file,
      name: file.name || "selfie.jpg",
      type: file.type || "image/jpeg",
      lastModified: file.lastModified || Date.now(),
      updatedAt: Date.now(),
    } satisfies StoredSelfieDraft);
    await waitForTransaction(transaction);
  } finally {
    db.close();
  }
}

export async function loadSelfieDraft(): Promise<File | null> {
  const db = await openDraftDb();
  try {
    const transaction = db.transaction(STORE_NAME, "readonly");
    const request = transaction.objectStore(STORE_NAME).get(SELFIE_KEY);

    const stored = await new Promise<StoredSelfieDraft | undefined>((resolve, reject) => {
      request.onsuccess = () => resolve(request.result as StoredSelfieDraft | undefined);
      request.onerror = () => reject(request.error ?? new Error("Failed to load selfie draft"));
    });

    await waitForTransaction(transaction);

    if (!stored?.blob) return null;

    return new File([stored.blob], stored.name || "selfie.jpg", {
      type: stored.type || stored.blob.type || "image/jpeg",
      lastModified: stored.lastModified || Date.now(),
    });
  } finally {
    db.close();
  }
}

export async function clearSelfieDraft(): Promise<void> {
  const db = await openDraftDb();
  try {
    const transaction = db.transaction(STORE_NAME, "readwrite");
    transaction.objectStore(STORE_NAME).delete(SELFIE_KEY);
    await waitForTransaction(transaction);
  } finally {
    db.close();
  }
}
