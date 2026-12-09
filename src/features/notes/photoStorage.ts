import { Directory, File, Paths } from 'expo-file-system';

const PHOTOS_DIR_NAME = 'orbit-photos';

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
