import { Directory, File, Paths } from 'expo-file-system';

const PHOTOS_DIR_NAME = 'orbit-photos';

export interface PhotoStorageStats {
  count: number;
  totalBytes: number;
}

function getPhotosDirectory(): Directory {
  return new Directory(Paths.document, PHOTOS_DIR_NAME);
}

function ensurePhotosDirectory(): Directory {
  const dir = getPhotosDirectory();
  if (!dir.exists) {
    dir.create({ intermediates: true, idempotent: true });
  }
  return dir;
}

function extractExtension(uri: string): string {
  const clean = uri.split('?')[0] ?? '';
  const match = /\.[a-zA-Z0-9]+$/.exec(clean);
  return match ? match[0].toLowerCase() : '.jpg';
}

export function getPhotoUri(filename?: string | null): string | null {
  if (!filename) return null;
  return new File(getPhotosDirectory(), filename).uri;
}

export async function deletePhotoFile(filename?: string | null): Promise<void> {
  if (!filename) return;
  try {
    const file = new File(getPhotosDirectory(), filename);
    if (file.exists) {
      file.delete();
    }
  } catch {
    // Ignore missing/unremovable file errors during cleanup
  }
}

export async function savePhotoFromUri(
  sourceUri: string,
  articleId: number,
  previousFilename?: string | null,
): Promise<string> {
  const dir = ensurePhotosDirectory();
  const ext = extractExtension(sourceUri);
  const filename = `note-${articleId}-${Date.now()}${ext}`;
  const sourceFile = new File(sourceUri);
  const destFile = new File(dir, filename);

  // Copy-first-delete-later so a failed copy never loses the previous photo
  sourceFile.copy(destFile);

  if (previousFilename && previousFilename !== filename) {
    await deletePhotoFile(previousFilename);
  }

  return filename;
}

export async function getPhotoStorageStats(): Promise<PhotoStorageStats> {
  try {
    const dir = getPhotosDirectory();
    if (!dir.exists) {
      return { count: 0, totalBytes: 0 };
    }
    const entries = dir.list();
    let count = 0;
    let totalBytes = 0;
    for (const entry of entries) {
      if (entry instanceof File) {
        count += 1;
        totalBytes += entry.size ?? 0;
      }
    }
    return { count, totalBytes };
  } catch {
    return { count: 0, totalBytes: 0 };
  }
}

export async function cleanupOrphanedPhotos(activeFilenames: Set<string>): Promise<number> {
  try {
    const dir = getPhotosDirectory();
    if (!dir.exists) return 0;

    const entries = dir.list();
    let deleted = 0;
    for (const entry of entries) {
      if (entry instanceof File && !activeFilenames.has(entry.name)) {
        try {
          entry.delete();
          deleted += 1;
        } catch {
          // Skip files that cannot be deleted
        }
      }
    }
    return deleted;
  } catch {
    return 0;
  }
}

export function formatBytes(bytes: number): string {
  if (bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}
