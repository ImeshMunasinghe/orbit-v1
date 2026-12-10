import { Alert, Linking } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import {
  ensureCameraPermission,
  ensureMediaLibraryPermission,
  promptOpenSettings,
} from '../src/features/notes/permissionService';
import {
  cleanupOrphanedPhotos,
  deletePhotoFile,
  formatBytes,
  getPhotoStorageStats,
  getPhotoUri,
  savePhotoFromUri,
} from '../src/features/notes/photoStorage';

const mockCopy = jest.fn();
const mockDelete = jest.fn();
const mockDirCreate = jest.fn();
const mockDirList = jest.fn<unknown[], []>(() => []);
let mockDirExists = false;

jest.mock('expo-image-picker', () => ({
  getCameraPermissionsAsync: jest.fn(),
  requestCameraPermissionsAsync: jest.fn(),
  getMediaLibraryPermissionsAsync: jest.fn(),
  requestMediaLibraryPermissionsAsync: jest.fn(),
}));

jest.mock('expo-file-system', () => {
  class MockFile {
    uri: string;
    name: string;
    size = 2048;
    exists = true;
    constructor(...parts: (string | { uri: string })[]) {
      this.uri = parts.map((p) => (typeof p === 'string' ? p : p.uri)).join('/');
      const segments = this.uri.split('/');
      this.name = segments[segments.length - 1] ?? '';
    }
    copy = mockCopy;
    delete = mockDelete;
  }

  class MockDirectory {
    uri: string;
    get exists() {
      return mockDirExists;
    }
    constructor(...parts: (string | { uri: string })[]) {
      this.uri = parts.map((p) => (typeof p === 'string' ? p : p.uri)).join('/');
    }
    create = mockDirCreate;
    list = mockDirList;
  }

  return {
    Directory: MockDirectory,
    File: MockFile,
    Paths: {
      document: { uri: 'file:///documents' },
    },
  };
});

describe('permissionService and photoStorage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns granted, denied, and blocked outcomes for camera permissions', async () => {
    (ImagePicker.getCameraPermissionsAsync as jest.Mock).mockResolvedValueOnce({
      granted: true,
    });
    await expect(ensureCameraPermission()).resolves.toBe('granted');

    (ImagePicker.getCameraPermissionsAsync as jest.Mock).mockResolvedValueOnce({
      granted: false,
    });
    (ImagePicker.requestCameraPermissionsAsync as jest.Mock).mockResolvedValueOnce({
      granted: false,
      canAskAgain: true,
    });
    await expect(ensureCameraPermission()).resolves.toBe('denied');

    (ImagePicker.getCameraPermissionsAsync as jest.Mock).mockResolvedValueOnce({
      granted: false,
    });
    (ImagePicker.requestCameraPermissionsAsync as jest.Mock).mockResolvedValueOnce({
      granted: false,
      canAskAgain: false,
    });
    await expect(ensureCameraPermission()).resolves.toBe('blocked');
  });

  it('recognizes limited media library permission', async () => {
    (ImagePicker.getMediaLibraryPermissionsAsync as jest.Mock).mockResolvedValueOnce({
      granted: true,
      accessPrivileges: 'limited',
    });
    await expect(ensureMediaLibraryPermission()).resolves.toBe('limited');
  });

  it('prompts Open Settings and invokes Linking.openSettings on confirm', () => {
    const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(jest.fn());
    const settingsSpy = jest.spyOn(Linking, 'openSettings').mockResolvedValue();

    promptOpenSettings('camera');
    expect(alertSpy).toHaveBeenCalledTimes(1);

    const buttons = alertSpy.mock.calls[0]?.[2] as { text?: string; onPress?: () => void }[];
    const openBtn = buttons?.find((b) => b.text === 'Open Settings');
    openBtn?.onPress?.();
    expect(settingsSpy).toHaveBeenCalledTimes(1);
  });

  it('copies photo before deleting previous file and resolves persistent URI', async () => {
    const filename = await savePhotoFromUri('file:///tmp/picked.png', 77, 'old-photo.jpg');
    expect(filename).toMatch(/^note-77-\d+\.png$/);
    expect(mockDirCreate).toHaveBeenCalledTimes(1);
    expect(mockCopy).toHaveBeenCalledTimes(1);
    expect(mockDelete).toHaveBeenCalledTimes(1);
    expect(getPhotoUri(filename)).toBe(`file:///documents/orbit-photos/${filename}`);

    await deletePhotoFile(filename);
    expect(mockDelete).toHaveBeenCalledTimes(2);
  });

  it('computes photo storage stats, formats bytes, and cleans orphaned files', async () => {
    const { File } = jest.requireMock('expo-file-system') as {
      File: new (...parts: string[]) => { name: string; size: number; delete: jest.Mock };
    };
    const active = new File('file:///documents/orbit-photos', 'keep.jpg');
    const orphan = new File('file:///documents/orbit-photos', 'orphan.jpg');

    mockDirExists = true;
    mockDirList.mockReturnValueOnce([active, orphan]).mockReturnValueOnce([active, orphan]);

    const stats = await getPhotoStorageStats();
    expect(stats).toEqual({ count: 2, totalBytes: 4096 });
    expect(formatBytes(0)).toBe('0 B');
    expect(formatBytes(4096)).toBe('4.0 KB');

    const removed = await cleanupOrphanedPhotos(new Set(['keep.jpg']));
    expect(removed).toBe(1);
    expect(mockDelete).toHaveBeenCalledTimes(1);
  });
});
