import type { LegalDoc } from './types'

export const doc: LegalDoc = {
  title: 'Terms of Use',
  intro:
    'Welcome to briochexanthi.com. This is our online menu: what we bake, when we are open and how to find us.',
  sections: [
    {
      heading: 'About the site and acceptance of these terms',
      body: [
        'The site belongs to and is operated by BRIOCHE Ι.Κ.Ε., Smyrnis 16, 67131 Xanthi, Greece. By using it, you accept these terms. If you do not accept them, please do not use the site.',
      ],
    },
    {
      heading: 'Nature of the content',
      body: [
        'Everything on the site is for information only:',
        {
          list: [
            'the menu, prices, availability and opening hours are indicative and may change at any time without notice,',
            'the prices and availability in the shop always prevail,',
            'product photos and illustrations are indicative; the real thing may look a little different, as it does in any bakery.',
          ],
        },
      ],
    },
    {
      heading: 'Allergens',
      body: [
        'Our products are made in a kitchen that handles gluten, milk, eggs, nuts, sesame, soy and other allergens. If you have an allergy or intolerance, please ask our staff before ordering. The website is not a substitute for that and does not guarantee the composition of any product.',
      ],
    },
    {
      heading: 'Ordering',
      body: [
        'You cannot place orders through this site. For delivery you will find links to efood, Wolt, BOX and Fagi.gr. Orders placed there are made through those platforms, under their own terms, prices and timings.',
      ],
    },
    {
      heading: 'Intellectual property',
      body: [
        'The name, logo, patterns, illustrations, photographs and texts on this site belong to BRIOCHE Ι.Κ.Ε. and are protected by law. Without our written permission you may not copy, republish or use them commercially.',
      ],
    },
    {
      heading: 'Acceptable use',
      body: [
        'The site is there to inform you. You may not do anything that damages its operation, alter its content, or use it in an unlawful or misleading way.',
      ],
    },
    {
      heading: 'Links to third parties',
      body: [
        'Links to Instagram, Facebook, Google Maps and the ordering platforms lead to third-party services with their own terms and privacy policies. We do not control their content and are not responsible for it.',
      ],
    },
    {
      heading: 'Limitation of liability',
      body: [
        'The site is provided “as is”, to the extent permitted by applicable law. We do our best to keep the content correct and up to date, but we are not liable for errors or omissions, or for how you use the information on the site.',
      ],
    },
    {
      heading: 'Changes to these terms',
      body: [
        'We may update these terms whenever needed. The version in force is always the one shown on this page, with the date of the latest update at the top.',
      ],
    },
    {
      heading: 'Governing law and jurisdiction',
      body: ['Greek law applies. The courts of Xanthi have jurisdiction over any dispute.'],
    },
    {
      heading: 'Contact',
      body: ['BRIOCHE Ι.Κ.Ε., Smyrnis 16, 67131 Xanthi, Greece. Phone: 2541 181818.'],
    },
  ],
}
