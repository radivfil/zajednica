/** Registar izvora vijesti. Redoslijed nije bitan; duplikati (isti URL) se uklanjaju. */
import { clubFeedsAdapter } from './club-feeds';
import { localPortalAdapter } from './local-portal';
import type { NewsAdapter } from '../types';

export const adapters: NewsAdapter[] = [clubFeedsAdapter, localPortalAdapter];
