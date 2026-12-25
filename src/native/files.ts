import { registerPlugin } from '@capacitor/core';
import { isPhone } from './phone.ts';

/** The dialog of Android that saves a file, in android/app/src/main/java/.../FilesPlugin.java. */
interface FilesPlugin {
  save(options: { name: string; type: string; text: string }): Promise<{ saved: boolean }>;
}

const Files = registerPlugin<FilesPlugin>('Files');

export interface NewFile {
  name: string;
  type: string;
  text: string;
}

/** Saves a file where the person wants. Returns false when they changed their mind. */
export async function saveFile(file: NewFile): Promise<boolean> {
  if (isPhone) return (await Files.save(file)).saved;
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([file.text], { type: file.type }));
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
  return true;
}

export function chooseFile(accept: string): Promise<string | undefined> {
  return new Promise((resolve, reject) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = accept;
    input.onchange = () => {
      const file = input.files?.[0];
      if (file) file.text().then(resolve, reject);
      else resolve(undefined);
    };
    input.oncancel = () => resolve(undefined);
    input.click();
  });
}
