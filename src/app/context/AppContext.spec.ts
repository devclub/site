import { AppContext } from './AppContext';
import { Advertising } from '../models/Advertising.model';
import { AdvertisingCompany } from '../models/AdvertisingCompany.model';
import { Config } from '../models/Config.model';
import { Team } from '../models/Team.model';

function sponsor(name: string, endDate?: string | null): AdvertisingCompany {
  return Object.assign(new AdvertisingCompany(), { name, logo: `${name}.png`, endDate });
}

describe('AppContext sponsor end dates', () => {
  let context: AppContext;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 31, 23, 59, 59, 999));
    context = new AppContext();
    context.config = Object.assign(new Config(), {
      photos: [],
      finances: { logoUrlPrefix: 'https://data.devclub.eu/finances' },
      team: { personUrlPrefix: 'https://data.devclub.eu/persons' },
    });
    context.advertising = new Advertising();
    context.team = Object.assign(new Team(), { team: [], persons: {} });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('keeps sponsors without an end date indefinitely', () => {
    vi.setSystemTime(new Date(2030, 0, 1));
    const companies = [sponsor('Missing'), sponsor('Empty', ''), sponsor('Null', null)];
    context.advertising.companies = companies;

    context.processData();

    expect(context.advertising.companies).toEqual(companies);
  });

  it('excludes expired sponsors but keeps future sponsors and the entire end date', () => {
    const inbank = sponsor('Inbank', '2026-12-31');
    const future = sponsor('Future', '2027-01-01');
    context.advertising.companies = [sponsor('Expired', '2026-12-30'), inbank, future];

    context.processData();

    expect(context.advertising.companies).toEqual([inbank, future]);
    expect(inbank.logoUrl).toBe('https://data.devclub.eu/finances/Inbank.png');
  });

  it('hides a sponsor from local midnight after its end date', () => {
    vi.setSystemTime(new Date(2027, 0, 1));
    context.advertising.companies = [sponsor('Inbank', '2026-12-31')];

    context.processData();

    expect(context.advertising.companies).toEqual([]);
  });

  it.each(['31.12.2026', '2026-02-30', '2026-2-3', 'not-a-date'])(
    'reports an invalid end date: %s',
    (endDate) => {
      context.advertising.companies = [sponsor('Invalid', endDate)];

      expect(() => context.processData()).toThrow('Invalid sponsor endDate for Invalid');
    },
  );
});
