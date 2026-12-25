import 'fake-indexeddb/auto';
import { beforeEach, expect, test, vi } from 'vitest';

const phone = vi.hoisted(() => ({
  workout: vi.fn(async () => {}),
  check: vi.fn(async () => ({ version: '1.1.0' as string | null, allowed: false })),
  allow: vi.fn(async () => ({ allowed: true })),
  install: vi.fn(async () => ({ started: true })),
  addListener: vi.fn(async () => {}),
}));
const said = vi.hoisted(() => ({ toast: vi.fn(), ask: vi.fn(async () => true) }));

vi.mock('../src/native/updater.ts', () => ({ Updater: phone }));
vi.mock('../src/native/phone.ts', () => ({ isPhone: true }));
vi.mock('../src/ui/layers.tsx', () => said);
vi.stubGlobal('document', { visibilityState: 'visible', addEventListener: vi.fn() });

const settle = () => new Promise((resolve) => setTimeout(resolve, 5));
const offers = () => said.toast.mock.calls.filter(([text]) => text.includes('1.1.0')).length;
const training = { id: 'a', name: 'Push', start: 1, items: [] } as never;

async function begin(workout: never | null = null) {
  const { active } = await import('../src/data/store.ts');
  await active.set(workout);
  const updates = await import('../src/screens/updates.ts');
  updates.followUpdates();
  await settle();
  return { active, updates };
}

beforeEach(() => {
  vi.resetModules();
  vi.clearAllMocks();
});

test('a new version is offered once', async () => {
  const { active } = await begin();
  expect(offers()).toBe(1);
  await active.set(training);
  await active.set(null);
  expect(offers()).toBe(1);
});

test('during a workout nothing is offered or installed', async () => {
  const { active, updates } = await begin(training);
  expect(phone.workout).toHaveBeenLastCalledWith({ active: true });
  expect(offers()).toBe(0);
  await updates.installUpdate();
  expect(phone.install).not.toHaveBeenCalled();
  await active.set(null);
  expect(phone.workout).toHaveBeenLastCalledWith({ active: false });
  expect(offers()).toBe(1);
});

test('the permission is asked only when it is missing', async () => {
  const { updates } = await begin();
  phone.allow.mockResolvedValueOnce({ allowed: false });
  await updates.installUpdate();
  expect(phone.install).not.toHaveBeenCalled();
  await updates.installUpdate();
  expect(phone.allow).toHaveBeenCalledTimes(2);
  expect(phone.install).toHaveBeenCalledTimes(1);
  expect(updates.installing.get()).toBe(true);
});

test('a failed download can be tried again', async () => {
  const { updates } = await begin();
  phone.install.mockRejectedValueOnce(new Error('no internet'));
  await updates.installUpdate();
  expect(updates.installing.get()).toBe(false);
  await updates.installUpdate();
  expect(phone.install).toHaveBeenCalledTimes(2);
});
