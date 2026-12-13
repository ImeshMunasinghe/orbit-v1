import { Directory, File, Paths } from 'expo-file-system';

const PROFILE_PHOTO_DIR_NAME = 'orbit-profile-photos';

export interface ProfilePhotoStorageStats {
  count: number;
  totalBytes: number;
}

function getProfilePhotosDirectory(): Directory {
  return new Directory(Paths.document, PROFILE_PHOTO_DIR_NAME);
}

function ensureProfilePhotosDirectory(): Directory {
  const dir = getProfilePhotosDirectory();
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

export function getProfilePhotoUri(filename?: string | null): string | null {
  if (!filename) return null;
  return new File(getProfilePhotosDirectory(), filename).uri;
}

export async function deleteProfilePhotoFile(filename?: string | null): Promise<void> {
  if (!filename) return;
  try {
    const file = new File(getProfilePhotosDirectory(), filename);
    if (file.exists) {
      file.delete();
    }
  } catch {
    // Ignore missing/unremovable file errors during cleanup
  }
}

export async function saveProfilePhotoFromUri(
  sourceUri: string,
  userId: number,
  previousFilename?: string | null,
): Promise<string> {
  const dir = ensureProfilePhotosDirectory();
  const ext = extractExtension(sourceUri);
  const filename = `profile-${userId}-${Date.now()}${ext}`;
  const sourceFile = new File(sourceUri);
  const destFile = new File(dir, filename);

  // Copy-first-delete-later so a failed copy never loses the previous photo
  await sourceFile.copy(destFile);

  if (previousFilename && previousFilename !== filename) {
    await deleteProfilePhotoFile(previousFilename);
  }

  return filename;
}

export async function getProfilePhotoStorageStats(): Promise<ProfilePhotoStorageStats> {
  try {
    const dir = getProfilePhotosDirectory();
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