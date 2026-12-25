import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { isPhone } from './phone.ts';

/**
 * Gives a file to the person: on the phone through the share menu, where it can be saved or sent,
 * in a browser as a download. Returns false when they closed the menu.
 */
export async function giveFile(name: string, text: string): Promise<boolean> {
  if (!isPhone) {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
    return true;
  }
  const { uri } = await Filesystem.writeFile({
    path: name,
    data: text,
    directory: Directory.Cache,
    encoding: Encoding.UTF8,
  });
  try {
    await Share.share({ title: name, files: [uri] });
    return true;
  } catch (error) {
    if (/cancel/i.test(String(error))) return false;
    throw error;
  }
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
