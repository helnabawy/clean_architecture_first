import * as migration_20261013_211021_initial from './20261013_211021_initial';
import * as migration_20261013_215737_painted_hull from './20261013_215737_painted_hull';
import * as migration_20261013_223601_private_collection from './20261013_223601_private_collection';
import * as migration_20261013_230233_filtered_light from './20261013_230233_filtered_light';
import * as migration_20261016_153753_developer_pages from './20261016_153753_developer_pages';
import * as migration_20261016_191002_about_page_variants from './20261016_191002_about_page_variants';

export const migrations = [
  {
    up: migration_20261013_211021_initial.up,
    down: migration_20261013_211021_initial.down,
    name: '20261013_211021_initial',
  },
  {
    up: migration_20261013_215737_painted_hull.up,
    down: migration_20261013_215737_painted_hull.down,
    name: '20261013_215737_painted_hull',
  },
  {
    up: migration_20261013_223601_private_collection.up,
    down: migration_20261013_223601_private_collection.down,
    name: '20261013_223601_private_collection',
  },
  {
    up: migration_20261013_230233_filtered_light.up,
    down: migration_20261013_230233_filtered_light.down,
    name: '20261013_230233_filtered_light',
  },
  {
    up: migration_20261016_153753_developer_pages.up,
    down: migration_20261016_153753_developer_pages.down,
    name: '20261016_153753_developer_pages',
  },
  {
    up: migration_20261016_191002_about_page_variants.up,
    down: migration_20261016_191002_about_page_variants.down,
    name: '20261016_191002_about_page_variants'
  },
];
