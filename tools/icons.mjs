// Writes src/ui/icon-paths.ts from the Material Symbols the app uses.
// Run with: node tools/icons.mjs
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const NAMES = [
  'today',
  'fitness_center',
  'history',
  'format_list_bulleted',
  'monitoring',
  'add',
  'more_vert',
  'more_horiz',
  'close',
  'check',
  'arrow_back',
  'chevron_right',
  'chevron_left',
  'search',
  'barcode_scanner',
  'settings',
  'timer',
  'keyboard_hide',
  'backspace',
  'delete',
  'edit',
  'link',
  'link_off',
  'swap_vert',
  'content_copy',
  'trophy',
  'tune',
  'download',
  'upload',
  'restaurant',
  'folder',
  'play_arrow',
  'info',
  'remove',
  'scale',
  'straighten',
  'drag_indicator',
  'keyboard_arrow_down',
  'menu_book',
  'sync_alt',
  'sticky_note_2',
  'flash_on',
  'warning',
  'local_fire_department',
  'wifi_off',
  'schedule',
  'share',
  'exercise',
  'weight',
];

const lines = NAMES.map((name) => {
  const file = `node_modules/@material-symbols/svg-500/rounded/${name}.svg`;
  if (!existsSync(file)) throw new Error(`There is no icon called ${name}`);
  const path = / d="([^"]+)"/.exec(readFileSync(file, 'utf8'))?.[1];
  return `  ${name}:\n    '${path}',`;
});
writeFileSync(
  'src/ui/icon-paths.ts',
  `// Made by tools/icons.mjs from Material Symbols (Apache License 2.0).\nexport const PATHS = {\n${lines.join('\n')}\n} as const;\n`,
);
