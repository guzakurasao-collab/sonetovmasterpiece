import { DriverId, GameStage } from '../data/gameData';

export type MusicSlotKey =
  | 'INTRO'
  | 'CHARACTER_CREATE'
  | 'DRIVER_SELECT'
  | 'TRACK_SELECT_KIMI'
  | 'TRACK_SELECT_MAX'
  | 'RACE_READY'
  | 'RACING_KIMI'
  | 'RACING_MAX'
  | 'RAGE_GAME_KIMI'
  | 'RAGE_GAME_MAX'
  | 'STORY_1'
  | 'STORY_2'
  | 'STORY_3'
  | 'STORY_4'
  | 'DJ_1'
  | 'DJ_2'
  | 'DJ_3'
  | 'DJ_4'
  | 'DJ_5'
  | 'DJ_6'
  | 'DJ_7'
  | 'DJ_8'
  | 'DJ_9'
  | 'DJ_10'
  | 'DJ_11'
  | 'DJ_12'
  | 'NEBOJSA_SONG'
  | 'TREZOR_CLIMB';

export function getMusicSlot(stage: GameStage, driverId: DriverId | null): MusicSlotKey {
  if (stage === 'TRACK_SELECT') {
    return driverId === 'max' ? 'TRACK_SELECT_MAX' : 'TRACK_SELECT_KIMI';
  }
  if (stage === 'RACING') {
    return driverId === 'max' ? 'RACING_MAX' : 'RACING_KIMI';
  }
  if (stage === 'NEXT_GAME') {
    return driverId === 'max' ? 'RAGE_GAME_MAX' : 'RAGE_GAME_KIMI';
  }
  if (stage === 'THIRD_GAME' || stage === 'FOURTH_GAME') {
    return 'RACE_READY';
  }
  return stage;
}

export interface StoredMusicTrack {
  stage: MusicSlotKey;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  blob: Blob;
  startSeconds: number;
  durationSeconds?: number;
  updatedAt: number;
}

export interface MusicTrackMeta {
  stage: MusicSlotKey;
  fileName: string;
  sizeBytes: number;
  url: string;
  startSeconds: number;
  durationSeconds?: number;
}

const DB_NAME = 'duel_na_stazi_music_db';
const DB_VERSION = 1;
const STORE_NAME = 'page_music';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'stage' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export function probeAudioDuration(file: Blob): Promise<number | undefined> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const probe = new Audio();
    probe.preload = 'metadata';

    const cleanup = () => {
      probe.removeAttribute('src');
      probe.load();
      URL.revokeObjectURL(url);
    };

    const timer = window.setTimeout(() => {
      cleanup();
      resolve(undefined);
    }, 3500);

    probe.onloadedmetadata = () => {
      window.clearTimeout(timer);
      const dur = Number.isFinite(probe.duration) && probe.duration > 0 ? probe.duration : undefined;
      cleanup();
      resolve(dur);
    };

    probe.onerror = () => {
      window.clearTimeout(timer);
      cleanup();
      resolve(undefined);
    };

    probe.src = url;
  });
}

export async function savePageMusic(
  stage: MusicSlotKey,
  file: File,
  startSeconds = 0,
  durationSeconds?: number,
): Promise<StoredMusicTrack> {
  const db = await openDb();
  const safeStart = Math.max(0, Math.floor(startSeconds));
  const record: StoredMusicTrack = {
    stage,
    fileName: file.name,
    mimeType: file.type || 'audio/mpeg',
    sizeBytes: file.size,
    blob: file,
    startSeconds: safeStart,
    durationSeconds,
    updatedAt: Date.now(),
  };

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(record);
    tx.oncomplete = () => {
      db.close();
      resolve(record);
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}

export async function updatePageMusicStart(
  stage: MusicSlotKey,
  startSeconds: number,
  durationSeconds?: number,
): Promise<void> {
  const db = await openDb();
  const safeStart = Math.max(0, Math.floor(startSeconds));

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const getReq = store.get(stage);

    getReq.onsuccess = () => {
      const existing = getReq.result as StoredMusicTrack | undefined;
      if (!existing) {
        return;
      }
      const maxDur = durationSeconds ?? existing.durationSeconds;
      const clampedStart =
        maxDur !== undefined && maxDur > 1
          ? Math.min(safeStart, Math.floor(maxDur - 1))
          : safeStart;

      store.put({
        ...existing,
        startSeconds: Math.max(0, clampedStart),
        durationSeconds: maxDur,
        updatedAt: Date.now(),
      });
    };

    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}

export async function deletePageMusic(stage: MusicSlotKey): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(stage);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}

const VALID_MUSIC_SLOTS = new Set<string>([
  'INTRO',
  'CHARACTER_CREATE',
  'DRIVER_SELECT',
  'TRACK_SELECT_KIMI',
  'TRACK_SELECT_MAX',
  'RACE_READY',
  'RACING_KIMI',
  'RACING_MAX',
  'RAGE_GAME_KIMI',
  'RAGE_GAME_MAX',
  'STORY_1',
  'STORY_2',
  'STORY_3',
  'STORY_4',
  'DJ_1',
  'DJ_2',
  'DJ_3',
  'DJ_4',
  'DJ_5',
  'DJ_6',
  'DJ_7',
  'DJ_8',
  'DJ_9',
  'DJ_10',
  'DJ_11',
  'DJ_12',
  'NEBOJSA_SONG',
  'TREZOR_CLIMB',
]);

export async function loadAllPageMusic(): Promise<Partial<Record<MusicSlotKey, StoredMusicTrack>>> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const request = tx.objectStore(STORE_NAME).getAll();
    request.onsuccess = () => {
      db.close();
      const map: Partial<Record<MusicSlotKey, StoredMusicTrack>> = {};
      for (const item of request.result as StoredMusicTrack[]) {
        if (!VALID_MUSIC_SLOTS.has(item.stage)) {
          continue;
        }
        map[item.stage] = {
          ...item,
          startSeconds:
            typeof item.startSeconds === 'number' && Number.isFinite(item.startSeconds)
              ? Math.max(0, Math.floor(item.startSeconds))
              : 0,
        };
      }
      resolve(map);
    };
    request.onerror = () => {
      db.close();
      reject(request.error);
    };
  });
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatSeconds(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}
