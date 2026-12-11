import * as migration_20261013_211021_initial from './20261013_211021_initial';
import * as migration_20261013_215737_painted_hull from './20261013_215737_painted_hull';
import * as migration_20261013_223601_private_collection from './20261013_223601_private_collection';
import * as migration_20261013_230233_filtered_light from './20261013_230233_filtered_light';
import * as migration_20261016_153753_developer_pages from './20261016_153753_developer_pages';
import * as migration_20261016_191002_about_page_variants from './20261016_191002_about_page_variants';
import * as migration_20261016_194921_header_cta_optional from './20261016_194921_header_cta_optional';
import * as migration_20261016_200533_ai_chat from './20261016_200533_ai_chat';
import * as migration_20261017_130857_google_place_reviews from './20261017_130857_google_place_reviews';
import * as migration_20261017_144558_blob_prefix from './20261017_144558_blob_prefix';
import * as migration_20261019_080814_marketing_role from './20261019_080814_marketing_role';
import * as migration_20261026_072734_careers from './20261026_072734_careers';
import * as migration_20261026_073042_our_team from './20261026_073042_our_team';
import * as migration_20261026_111937_hr_role from './20261026_111937_hr_role';
import * as migration_20261130_090521_campaign_pages from './20261130_090521_campaign_pages';
import * as migration_20261130_092640_campaign_slider from './20261130_092640_campaign_slider';
import * as migration_20261208_191157_brochure_link from './20261208_191157_brochure_link';
import * as migration_20261211_071904_project_number from './20261211_071904_project_number';
import * as migration_20261211_153950_lead_campaign from './20261211_153950_lead_campaign';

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
    name: '20261016_191002_about_page_variants',
  },
  {
    up: migration_20261016_194921_header_cta_optional.up,
    down: migration_20261016_194921_header_cta_optional.down,
    name: '20261016_194921_header_cta_optional',
  },
  {
    up: migration_20261016_200533_ai_chat.up,
    down: migration_20261016_200533_ai_chat.down,
    name: '20261016_200533_ai_chat',
  },
  {
    up: migration_20261017_130857_google_place_reviews.up,
    down: migration_20261017_130857_google_place_reviews.down,
    name: '20261017_130857_google_place_reviews',
  },
  {
    up: migration_20261017_144558_blob_prefix.up,
    down: migration_20261017_144558_blob_prefix.down,
    name: '20261017_144558_blob_prefix',
  },
  {
    up: migration_20261019_080814_marketing_role.up,
    down: migration_20261019_080814_marketing_role.down,
    name: '20261019_080814_marketing_role',
  },
  {
    up: migration_20261026_072734_careers.up,
    down: migration_20261026_072734_careers.down,
    name: '20261026_072734_careers',
  },
  {
    up: migration_20261026_073042_our_team.up,
    down: migration_20261026_073042_our_team.down,
    name: '20261026_073042_our_team',
  },
  {
    up: migration_20261026_111937_hr_role.up,
    down: migration_20261026_111937_hr_role.down,
    name: '20261026_111937_hr_role',
  },
  {
    up: migration_20261130_090521_campaign_pages.up,
    down: migration_20261130_090521_campaign_pages.down,
    name: '20261130_090521_campaign_pages',
  },
  {
    up: migration_20261130_092640_campaign_slider.up,
    down: migration_20261130_092640_campaign_slider.down,
    name: '20261130_092640_campaign_slider',
  },
  {
    up: migration_20261208_191157_brochure_link.up,
    down: migration_20261208_191157_brochure_link.down,
    name: '20261208_191157_brochure_link',
  },
  {
    up: migration_20261211_071904_project_number.up,
    down: migration_20261211_071904_project_number.down,
    name: '20261211_071904_project_number',
  },
  {
    up: migration_20261211_153950_lead_campaign.up,
    down: migration_20261211_153950_lead_campaign.down,
    name: '20261211_153950_lead_campaign'
  },
];
