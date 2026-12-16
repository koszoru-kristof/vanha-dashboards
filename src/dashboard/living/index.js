import { archipelago } from './archipelago.js';
import { bloom } from './bloom.js';
import { current } from './current.js';
import { nocturne } from './nocturne.js';
import { windows } from './windows.js';

import { fox } from './fox.js';
import { train } from './train.js';
import { wind } from './wind.js';
import { library } from './library.js';

import { moth } from './moth.js';
import { catPrint } from './cat.js';
import { murmuration } from './flock.js';
import { keeper } from './keeper.js';
import { field } from './field.js';
import { bath } from './bath.js';

import { whale } from './whale.js';
import { atlas } from './atlas.js';
import { islet } from './islet.js';
import { lanterns } from './lanterns.js';
import { loom } from './loom.js';
import { TYPOGRAPHY } from './typography/index.js';

const WORDLESS = [whale, atlas, islet, lanterns, loom, moth, catPrint, murmuration, keeper, field, bath];
const ILLUSTRATION = [
  ...WORDLESS,
  archipelago, fox, train, wind, library, bloom, current, nocturne, windows,
];

export const COLLECTIONS = [
  { name: 'Illustration', prints: ILLUSTRATION },
  { name: 'Typography', prints: TYPOGRAPHY },
];
export const LIVING = COLLECTIONS.flatMap(collection => collection.prints);
export const EXPORTABLE = new Set([...WORDLESS, ...TYPOGRAPHY]);
