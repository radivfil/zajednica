/**
 * Prijevodi zajedničkih UI nizova. Hrvatski je zadani jezik.
 * Za dodavanje engleskog: popuniti `en`, napraviti stranice pod src/pages/en/
 * i uključiti jezični izbornik u Header.astro (vidi README).
 */
export const languages = { hr: 'Hrvatski', en: 'English' } as const;
export const defaultLang = 'hr';
export type Lang = keyof typeof languages;

export const ui = {
  hr: {
    'nav.clubs': 'Klubovi',
    'nav.news': 'Vijesti',
    'nav.events': 'Događanja',
    'nav.calls': 'Javni pozivi',
    'nav.parents': 'Za roditelje',
    'nav.about': 'O zajednici',
    'nav.menu': 'Izbornik',
    'nav.skip': 'Preskoči na sadržaj',
    'search.label': 'Pretraži klubove',
    'search.placeholder': 'Traži klub ili sport…',
  },
  en: {
    'nav.clubs': 'Clubs',
    'nav.news': 'News',
    'nav.events': 'Events',
    'nav.calls': 'Public calls',
    'nav.parents': 'For parents',
    'nav.about': 'About',
    'nav.menu': 'Menu',
    'nav.skip': 'Skip to content',
    'search.label': 'Search clubs',
    'search.placeholder': 'Search club or sport…',
  },
} as const;

export function useTranslations(lang: Lang = defaultLang) {
  return (key: keyof (typeof ui)['hr']) => ui[lang][key] ?? ui[defaultLang][key];
}
