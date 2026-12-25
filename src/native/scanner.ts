import {
  BarcodeFormat,
  BarcodeScanner,
  GoogleBarcodeScannerModuleInstallState,
} from '@capacitor-mlkit/barcode-scanning';
import { isPhone } from './phone.ts';

export type Scan = { code: string } | { problem: 'closed' | 'missing' | 'installing' };

const FORMATS = [BarcodeFormat.Ean13, BarcodeFormat.Ean8, BarcodeFormat.UpcA, BarcodeFormat.UpcE];

/**
 * The scanner that comes with Google Play services. It opens its own camera screen, so the app
 * does not need the permission for the camera. The phone may have to bring it the first time.
 */
export async function scanBarcode(whenInstalling: () => void): Promise<Scan> {
  if (!isPhone) return { problem: 'missing' };
  try {
    const { available } = await BarcodeScanner.isGoogleBarcodeScannerModuleAvailable();
    if (!available) {
      whenInstalling();
      if (!(await install())) return { problem: 'installing' };
    }
    const { barcodes } = await BarcodeScanner.scan({ formats: FORMATS });
    const code = barcodes[0]?.rawValue;
    return code ? { code } : { problem: 'closed' };
  } catch (error) {
    return { problem: /cancel/i.test(String(error)) ? 'closed' : 'missing' };
  }
}

async function install(): Promise<boolean> {
  return new Promise((resolve) => {
    const late = setTimeout(() => end(false), 60_000);
    const listening = BarcodeScanner.addListener(
      'googleBarcodeScannerModuleInstallProgress',
      ({ state }) => {
        if (state === GoogleBarcodeScannerModuleInstallState.COMPLETED) end(true);
        if (
          state === GoogleBarcodeScannerModuleInstallState.FAILED ||
          state === GoogleBarcodeScannerModuleInstallState.CANCELED
        ) {
          end(false);
        }
      },
    );
    const end = (done: boolean) => {
      clearTimeout(late);
      listening.then((one) => one.remove());
      resolve(done);
    };
    BarcodeScanner.installGoogleBarcodeScannerModule().catch(() => end(false));
  });
}
