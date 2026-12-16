import * as migration_20261209_074920_initial from './20261209_074920_initial';
import * as migration_20261209_075752_header_footer from './20261209_075752_header_footer';
import * as migration_20261209_123512_publication from './20261209_123512_publication';
import * as migration_20261209_175025_admin_preferences from './20261209_175025_admin_preferences';
import * as migration_20261216_233005_google_reviews from './20261216_233005_google_reviews';

export const migrations = [
  {
    up: migration_20261209_074920_initial.up,
    down: migration_20261209_074920_initial.down,
    name: '20261209_074920_initial',
  },
  {
    up: migration_20261209_075752_header_footer.up,
    down: migration_20261209_075752_header_footer.down,
    name: '20261209_075752_header_footer',
  },
  {
    up: migration_20261209_123512_publication.up,
    down: migration_20261209_123512_publication.down,
    name: '20261209_123512_publication',
  },
  {
    up: migration_20261209_175025_admin_preferences.up,
    down: migration_20261209_175025_admin_preferences.down,
    name: '20261209_175025_admin_preferences',
  },
  {
    up: migration_20261216_233005_google_reviews.up,
    down: migration_20261216_233005_google_reviews.down,
    name: '20261216_233005_google_reviews'
  },
];
