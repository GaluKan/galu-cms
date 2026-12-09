import * as migration_20261209_074920_initial from './20261209_074920_initial';
import * as migration_20261209_075752_header_footer from './20261209_075752_header_footer';
import * as migration_20261209_123512_publication from './20261209_123512_publication';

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
    name: '20261209_123512_publication'
  },
];
