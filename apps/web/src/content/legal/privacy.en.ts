import type { LegalDoc } from './types'

export const doc: LegalDoc = {
  title: 'Privacy Policy',
  intro:
    'briochexanthi.com is the online menu of our shop: what we serve, when we are open, where we are and how to reach us. We collect very little, and here is exactly what.',
  sections: [
    {
      heading: 'Who we are',
      body: [
        'The data controller for this website is BRIOCHE Ι.Κ.Ε., Smyrnis 16, 67131 Xanthi, Greece, phone 2541 181818. For any privacy request, call us on that number or write to us by post at that address.',
      ],
    },
    {
      heading: 'What we process when you visit',
      body: [
        'The site has no user accounts, no contact form, no newsletter, no online ordering or payment, no analytics and no advertising, and its fonts are served from the site itself. To deliver the pages, however, the server necessarily records some technical details: your IP address, the date and time of the request, the page requested and your browser user-agent. These details:',
        {
          list: [
            'are used only for technical purposes: to serve the pages, keep the site secure and troubleshoot problems,',
            'are kept for a limited period and then deleted,',
            'rely on our legitimate interest in operating the site safely, under Article 6(1)(f) of the General Data Protection Regulation (GDPR).',
          ],
        },
        'We do not collect location data and we do not combine these technical details with your identity. If you call the shop by phone, that happens outside the website and is not covered by this policy.',
      ],
    },
    {
      heading: 'Cookies',
      body: [
        'The site sets no cookies and uses no similar tracking technologies for visitors. That is why there is no consent banner: there is nothing for you to consent to.',
        'The only exception is the login cookie used by our own staff inside the content-management area, which is not open to the public.',
        'If this ever changes, for example if we add analytics, we will update this policy first and ask for your consent wherever it is required, in line with Greek Law 3471/2006.',
      ],
    },
    {
      heading: 'Links to third parties',
      body: [
        'The site links to Instagram, Facebook, Google Maps and the ordering platforms efood, Wolt, BOX and Fagi.gr. Each of these services has its own terms and its own privacy policy. When you order through a platform, your data is handled by that platform under its terms, and we are not responsible for how it does so.',
      ],
    },
    {
      heading: 'Sharing and transfers',
      body: [
        'We do not sell data or pass it on to third parties. The website’s hosting provider processes the technical data on our behalf, as a data processor, solely to run the site.',
      ],
    },
    {
      heading: 'Retention',
      body: [
        'Server log files are kept for a limited period, only as long as needed for security and troubleshooting, and are then deleted.',
      ],
    },
    {
      heading: 'Your rights',
      body: [
        'Under the GDPR you have the right to access your data, to have it rectified or erased, to restrict or object to its processing, and to data portability where it applies.',
        'To exercise these rights, call us on 2541 181818 or write to us at Smyrnis 16, 67131 Xanthi, Greece. We will respond without undue delay.',
        'You also have the right to lodge a complaint with the Hellenic Data Protection Authority (www.dpa.gr).',
      ],
    },
    {
      heading: 'Children',
      body: ['The site is not directed at children and we do not knowingly collect their data.'],
    },
    {
      heading: 'Changes to this policy',
      body: [
        'If anything here changes, the new version will be published on this page, with the date of the latest update shown at the top.',
      ],
    },
  ],
}
