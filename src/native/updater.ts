import { registerPlugin } from '@capacitor/core';

/** New versions from GitHub, in android/app/src/main/java/.../UpdaterPlugin.java. */
interface UpdaterPlugin {
  /** Nothing is installed during a workout: that would close the app and stop the rest alarm. */
  workout(options: { active: boolean }): Promise<void>;
  /** The newest version, or null when this is the newest. */
  check(): Promise<{ version: string | null; allowed: boolean }>;
  /** Opens the settings of the phone, where the person allows the app to install. */
  allow(): Promise<{ allowed: boolean }>;
  /** Downloads and installs. Not started when there is nothing new or a workout is in progress. */
  install(): Promise<{ started: boolean }>;
  addListener(event: 'failed' | 'refused', listener: () => void): Promise<unknown>;
}

export const Updater = registerPlugin<UpdaterPlugin>('Updater');
