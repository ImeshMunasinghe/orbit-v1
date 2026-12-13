import {
  deleteProfilePhotoFile,
  getProfilePhotoStorageStats,
  getProfilePhotoUri,
  saveProfilePhotoFromUri,
} from '../src/features/profile/profilePhotoStorage';

const mockCopy = jest.fn();
const mockDelete = jest.fn();
const mockDirCreate = jest.fn();
const mockDirList = jest.fn<unknown[], []>(() => []);
let mockDirExists = false;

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

describe('profile photo storage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockDirExists = false;
    mockDirList.mockReturnValue([]);
  });

  it('copies picked photo before deleting previous file and resolves persistent URI', async () => {
    const filename = await saveProfilePhotoFromUri('file:///tmp/picked.png', 77, 'old-photo.jpg');
    expect(filename).toMatch(/^profile-77-\d+\.png$/);
    expect(mockDirCreate).toHaveBeenCalledTimes(1);
    expect(mockCopy).toHaveBeenCalledTimes(1);
    expect(mockDelete).toHaveBeenCalledTimes(1);
    expect(getProfilePhotoUri(filename)).toBe(`file:///documents/orbit-profile-photos/${filename}`);

    await deleteProfilePhotoFile(filename);
    expect(mockDelete).toHaveBeenCalledTimes(2);
  });

  it('computes profile photo storage stats and handles missing directory', async () => {
    const { File } = jest.requireMock('expo-file-system') as {
      File: new (...parts: string[]) => { name: string; size: number; delete: jest.Mock };
    };
    const active = new File('file:///documents/orbit-profile-photos', 'keep.jpg');
    const orphan = new File('file:///documents/orbit-profile-photos', 'orphan.jpg');

    mockDirExists = true;
    mockDirList.mockReturnValue([active, orphan]);

    const stats = await getProfilePhotoStorageStats();
    expect(stats).toEqual({ count: 2, totalBytes: 4096 });

    mockDirExists = false;
    const emptyStats = await getProfilePhotoStorageStats();
    expect(emptyStats).toEqual({ count: 0, totalBytes: 0 });
  });
});
