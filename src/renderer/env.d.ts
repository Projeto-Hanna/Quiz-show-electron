interface SaveFilePickerAcceptType {
  description?: string;
  accept: Record<string, string[]>;
}

interface SaveFilePickerOptions {
  suggestedName?: string;
  types?: SaveFilePickerAcceptType[];
}

interface FileSystemWritableFileStream {
  write: (data: string | Blob) => Promise<void>;
  close: () => Promise<void>;
}

interface FileSystemFileHandle {
  readonly name: string;
  createWritable: () => Promise<FileSystemWritableFileStream>;
}

interface Window {
  electron?: {
    exitApp: () => void;
    openExternal: (url: string) => void;
    saveJsonFile?: (
      content: string,
      defaultFileName?: string,
    ) => Promise<{ canceled: boolean; fileName?: string }>;
  };
  showSaveFilePicker?: (
    options?: SaveFilePickerOptions,
  ) => Promise<FileSystemFileHandle>;
}
