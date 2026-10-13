import * as migration_20261013_211021_initial from './20261013_211021_initial';
import * as migration_20261013_215737_painted_hull from './20261013_215737_painted_hull';

export const migrations = [
  {
    up: migration_20261013_211021_initial.up,
    down: migration_20261013_211021_initial.down,
    name: '20261013_211021_initial',
  },
  {
    up: migration_20261013_215737_painted_hull.up,
    down: migration_20261013_215737_painted_hull.down,
    name: '20261013_215737_painted_hull'
  },
];
