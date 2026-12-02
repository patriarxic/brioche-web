import type { Locale, MenuSection } from '@/lib/types'

/** UI strings. Content (menu, hours, copy) comes from `@/lib/data`; this is only chrome. */
export interface Dictionary {
  siteName: string
  skipToContent: string
  nav: {
    label: string
    home: string
    menu: string
    contact: string
    order: string
    open: string
    close: string
  }
  lang: {
    /** Name of the *other* language, in that language. */
    switchTo: string
    /** Short code of the other language. */
    short: string
    label: string
  }
  status: {
    open: string
    closed: string
    openUntil: (time: string) => string
    closingSoon: (time: string) => string
    closingShort: string
    opensToday: (time: string) => string
    opensTomorrow: (time: string) => string
    opensOn: (day: string, time: string) => string
    checking: string
  }
  /** Indexed like Date#getDay (0 = Sunday). */
  days: [string, string, string, string, string, string, string]
  daysShort: [string, string, string, string, string, string, string]
  sections: Record<MenuSection, { label: string; short: string }>
  menu: {
    title: string
    lead: string
    search: string
    searchPlaceholder: string
    clearSearch: string
    closeSearch: string
    noResults: (q: string) => string
    resultCount: (n: number) => string
    from: string
    options: (n: number) => string
    viewOptions: string
    itemCount: (n: number) => string
    sectionsNav: string
    categoriesNav: string
    priceNote: string
    sheetNote: string
    close: string
    included: string
    orderCta: string
  }
  home: {
    eyebrow: string
    seeMenu: string
    orderOnline: string
    aboutEyebrow: string
    menuEyebrow: string
    menuTitle: string
    menuLead: string
    browseSection: (section: string) => string
    fullMenu: string
    favourites: string
    visitEyebrow: string
    visitTitle: string
    hoursTitle: string
    orderEyebrow: string
    orderTitle: string
    orderLead: string
    followTitle: string
    followLead: string
  }
  contact: {
    title: string
    lead: string
    address: string
    phone: string
    email: string
    hours: string
    today: string
    closed: string
    directions: string
    call: string
    deliveryTitle: string
    socialTitle: string
  }
  legal: {
    lastUpdated: string
    contents: string
  }
  notFound: {
    eyebrow: string
    title: string
    text: string
    home: string
    menu: string
  }
  footer: {
    visit: string
    explore: string
    follow: string
    rights: string
    privacy: string
    terms: string
    legalNav: string
  }
  meta: {
    homeTitle: string
    menuTitle: string
    menuDescription: string
    contactTitle: string
    contactDescription: string
    privacyTitle: string
    privacyDescription: string
    termsTitle: string
    termsDescription: string
  }
}

const el: Dictionary = {
  siteName: 'Brioche',
  skipToContent: 'Μετάβαση στο περιεχόμενο',
  nav: {
    label: 'Κύρια πλοήγηση',
    home: 'Αρχική',
    menu: 'Κατάλογος',
    contact: 'Επικοινωνία',
    order: 'Παραγγελία online',
    open: 'Άνοιγμα μενού',
    close: 'Κλείσιμο μενού',
  },
  lang: { switchTo: 'English', short: 'EN', label: 'Γλώσσα' },
  status: {
    open: 'Ανοιχτά',
    closed: 'Κλειστά',
    openUntil: (t) => `Ανοιχτά έως ${t}`,
    closingSoon: (t) => `Κλείνει σύντομα · ${t}`,
    closingShort: 'Κλείνει σύντομα',
    opensToday: (t) => `Ανοίγει σήμερα ${t}`,
    opensTomorrow: (t) => `Ανοίγει αύριο ${t}`,
    opensOn: (d, t) => `Ανοίγει ${d} ${t}`,
    checking: 'Ωράριο',
  },
  days: ['Κυριακή', 'Δευτέρα', 'Τρίτη', 'Τετάρτη', 'Πέμπτη', 'Παρασκευή', 'Σάββατο'],
  daysShort: ['Κυρ', 'Δευ', 'Τρί', 'Τετ', 'Πέμ', 'Παρ', 'Σάβ'],
  sections: {
    drinks: { label: 'Ροφήματα', short: 'Ροφήματα' },
    savory: { label: 'Αλμυρά', short: 'Αλμυρά' },
    sweet: { label: 'Γλυκά', short: 'Γλυκά' },
    fridge: { label: 'Ψυγείο', short: 'Ψυγείο' },
  },
  menu: {
    title: 'Κατάλογος',
    lead: 'Όλα όσα ψήνουμε και σερβίρουμε, κάθε μέρα.',
    search: 'Αναζήτηση',
    searchPlaceholder: 'Αναζήτηση στον κατάλογο…',
    clearSearch: 'Καθαρισμός αναζήτησης',
    closeSearch: 'Κλείσιμο αναζήτησης',
    noResults: (q) => `Δεν βρέθηκε κάτι για «${q}».`,
    resultCount: (n) => (n === 1 ? '1 αποτέλεσμα' : `${n} αποτελέσματα`),
    from: 'από',
    options: (n) => (n === 1 ? '1 επιλογή' : `${n} επιλογές`),
    viewOptions: 'Δείτε επιλογές',
    itemCount: (n) => (n === 1 ? '1 προϊόν' : `${n} προϊόντα`),
    sectionsNav: 'Ενότητες καταλόγου',
    categoriesNav: 'Κατηγορίες',
    priceNote: 'Οι τιμές περιλαμβάνουν ΦΠΑ.',
    sheetNote: 'Ενημερωτικά · παραγγελία στο κατάστημα ή online.',
    close: 'Κλείσιμο',
    included: 'Χωρίς χρέωση',
    orderCta: 'Παραγγελία online',
  },
  home: {
    eyebrow: 'Homemade · Coffee & more',
    seeMenu: 'Δείτε τον κατάλογο',
    orderOnline: 'Παραγγελία online',
    aboutEyebrow: 'Το Brioche',
    menuEyebrow: 'Ο κατάλογος',
    menuTitle: 'Κάτι για κάθε ώρα',
    menuLead: 'Από τον πρωινό καφέ μέχρι το απογευματινό γλυκό.',
    browseSection: (s) => `Όλα τα ${s.toLocaleLowerCase('el')}`,
    fullMenu: 'Ολόκληρος ο κατάλογος',
    favourites: 'Αγαπημένα',
    visitEyebrow: 'Επισκεφθείτε μας',
    visitTitle: 'Στην καρδιά της πόλης',
    hoursTitle: 'Ωράριο',
    orderEyebrow: 'Delivery',
    orderTitle: 'Παραγγελία online',
    orderLead: 'Το Brioche στην πόρτα σας, από την αγαπημένη σας πλατφόρμα.',
    followTitle: 'Ακολουθήστε μας',
    followLead: 'Φρέσκα από τον φούρνο, κάθε μέρα.',
  },
  contact: {
    title: 'Επικοινωνία',
    lead: 'Περάστε από το κατάστημα, πάρτε μας τηλέφωνο ή παραγγείλτε online.',
    address: 'Διεύθυνση',
    phone: 'Τηλέφωνο',
    email: 'Email',
    hours: 'Ωράριο λειτουργίας',
    today: 'Σήμερα',
    closed: 'Κλειστά',
    directions: 'Οδηγίες στον χάρτη',
    call: 'Κλήση',
    deliveryTitle: 'Παραγγελία online',
    socialTitle: 'Social',
  },
  legal: {
    lastUpdated: 'Τελευταία ενημέρωση',
    contents: 'Περιεχόμενα',
  },
  notFound: {
    eyebrow: 'Σφάλμα 404',
    title: 'Αυτό δεν βγήκε από τον φούρνο',
    text: 'Η σελίδα που ψάχνετε δεν υπάρχει ή μετακινήθηκε.',
    home: 'Αρχική σελίδα',
    menu: 'Δείτε τον κατάλογο',
  },
  footer: {
    visit: 'Επισκεφθείτε μας',
    explore: 'Πλοήγηση',
    follow: 'Ακολουθήστε μας',
    rights: 'Με επιφύλαξη παντός δικαιώματος.',
    privacy: 'Πολιτική Απορρήτου',
    terms: 'Όροι Χρήσης',
    legalNav: 'Νομικά',
  },
  meta: {
    homeTitle: 'Brioche · Homemade · Coffee & more · Ξάνθη',
    menuTitle: 'Κατάλογος',
    menuDescription:
      'Ο κατάλογος του Brioche: καφές, ροφήματα, τσουρέκια, πιροσκί, κατιμέρια, cookies, γλυκά και άλλα, με τιμές.',
    contactTitle: 'Επικοινωνία & ωράριο',
    contactDescription: 'Διεύθυνση, τηλέφωνο, ωράριο λειτουργίας και παραγγελία online για το Brioche στην Ξάνθη.',
    privacyTitle: 'Πολιτική Απορρήτου',
    privacyDescription: 'Πώς το Brioche συλλέγει, χρησιμοποιεί και προστατεύει τα προσωπικά δεδομένα σας.',
    termsTitle: 'Όροι Χρήσης',
    termsDescription: 'Οι όροι χρήσης του ιστότοπου του Brioche στην Ξάνθη.',
  },
}

const en: Dictionary = {
  siteName: 'Brioche',
  skipToContent: 'Skip to content',
  nav: {
    label: 'Main navigation',
    home: 'Home',
    menu: 'Menu',
    contact: 'Contact',
    order: 'Order online',
    open: 'Open menu',
    close: 'Close menu',
  },
  lang: { switchTo: 'Ελληνικά', short: 'ΕΛ', label: 'Language' },
  status: {
    open: 'Open',
    closed: 'Closed',
    openUntil: (t) => `Open until ${t}`,
    closingSoon: (t) => `Closing soon · ${t}`,
    closingShort: 'Closing soon',
    opensToday: (t) => `Opens today at ${t}`,
    opensTomorrow: (t) => `Opens tomorrow at ${t}`,
    opensOn: (d, t) => `Opens ${d} at ${t}`,
    checking: 'Hours',
  },
  days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  daysShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  sections: {
    drinks: { label: 'Drinks', short: 'Drinks' },
    savory: { label: 'Savoury', short: 'Savoury' },
    sweet: { label: 'Sweet', short: 'Sweet' },
    fridge: { label: 'From the fridge', short: 'Fridge' },
  },
  menu: {
    title: 'Menu',
    lead: 'Everything we bake and serve, every day.',
    search: 'Search',
    searchPlaceholder: 'Search the menu…',
    clearSearch: 'Clear search',
    closeSearch: 'Close search',
    noResults: (q) => `Nothing found for “${q}”.`,
    resultCount: (n) => (n === 1 ? '1 result' : `${n} results`),
    from: 'from',
    options: (n) => (n === 1 ? '1 option' : `${n} options`),
    viewOptions: 'View options',
    itemCount: (n) => (n === 1 ? '1 item' : `${n} items`),
    sectionsNav: 'Menu sections',
    categoriesNav: 'Categories',
    priceNote: 'Prices include VAT.',
    sheetNote: 'For information · order in store or online.',
    close: 'Close',
    included: 'No charge',
    orderCta: 'Order online',
  },
  home: {
    eyebrow: 'Homemade · Coffee & more',
    seeMenu: 'See the menu',
    orderOnline: 'Order online',
    aboutEyebrow: 'About Brioche',
    menuEyebrow: 'The menu',
    menuTitle: 'Something for every hour',
    menuLead: 'From the morning coffee to the afternoon treat.',
    browseSection: (s) => `All ${s.toLowerCase()}`,
    fullMenu: 'The full menu',
    favourites: 'Favourites',
    visitEyebrow: 'Visit us',
    visitTitle: 'In the heart of town',
    hoursTitle: 'Opening hours',
    orderEyebrow: 'Delivery',
    orderTitle: 'Order online',
    orderLead: 'Brioche at your door, from your favourite platform.',
    followTitle: 'Follow us',
    followLead: 'Fresh out of the oven, every day.',
  },
  contact: {
    title: 'Contact',
    lead: 'Drop by the shop, give us a call or order online.',
    address: 'Address',
    phone: 'Phone',
    email: 'Email',
    hours: 'Opening hours',
    today: 'Today',
    closed: 'Closed',
    directions: 'Get directions',
    call: 'Call',
    deliveryTitle: 'Order online',
    socialTitle: 'Social',
  },
  legal: {
    lastUpdated: 'Last updated',
    contents: 'Contents',
  },
  notFound: {
    eyebrow: 'Error 404',
    title: 'This one didn’t come out of the oven',
    text: 'The page you are looking for doesn’t exist or has moved.',
    home: 'Home page',
    menu: 'See the menu',
  },
  footer: {
    visit: 'Visit us',
    explore: 'Explore',
    follow: 'Follow us',
    rights: 'All rights reserved.',
    privacy: 'Privacy Policy',
    terms: 'Terms of Use',
    legalNav: 'Legal',
  },
  meta: {
    homeTitle: 'Brioche · Homemade · Coffee & more · Xanthi',
    menuTitle: 'Menu',
    menuDescription:
      'The Brioche menu: coffee, drinks, tsoureki, piroshki, katimeri, cookies, sweets and more, with prices.',
    contactTitle: 'Contact & opening hours',
    contactDescription: 'Address, phone, opening hours and online ordering for Brioche in Xanthi.',
    privacyTitle: 'Privacy Policy',
    privacyDescription: 'How Brioche collects, uses and protects your personal data.',
    termsTitle: 'Terms of Use',
    termsDescription: 'The terms of use of the Brioche website in Xanthi.',
  },
}

const DICTIONARIES: Record<Locale, Dictionary> = { el, en }

export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale]
}
