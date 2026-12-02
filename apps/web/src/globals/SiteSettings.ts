import type { GlobalConfig, TextFieldSingleValidation } from 'payload'

import { isLoggedIn, publicRead } from '../collections/access'
import { revalidateGlobalChange } from '../hooks/revalidate'

const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/

const validateTime: TextFieldSingleValidation = (value, { siblingData }) => {
  const closed = Boolean((siblingData as { closed?: boolean } | undefined)?.closed)
  if (closed) return true
  if (!value) return 'Required unless the day is closed (format HH:mm, e.g. 06:00).'
  if (!HHMM.test(value)) return 'Use 24h format HH:mm, e.g. 06:00 or 21:30.'
  return true
}

const notClosed = (_: unknown, siblingData: { closed?: boolean } | undefined) =>
  !siblingData?.closed

export const DAY_OPTIONS = [
  { value: '0', label: { el: 'Κυριακή', en: 'Sunday' } },
  { value: '1', label: { el: 'Δευτέρα', en: 'Monday' } },
  { value: '2', label: { el: 'Τρίτη', en: 'Tuesday' } },
  { value: '3', label: { el: 'Τετάρτη', en: 'Wednesday' } },
  { value: '4', label: { el: 'Πέμπτη', en: 'Thursday' } },
  { value: '5', label: { el: 'Παρασκευή', en: 'Friday' } },
  { value: '6', label: { el: 'Σάββατο', en: 'Saturday' } },
]

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site settings',
  access: { read: publicRead, update: isLoggedIn },
  admin: { group: 'Settings' },
  hooks: { afterChange: [revalidateGlobalChange('site-settings')] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Home & about',
          fields: [
            { name: 'tagline', type: 'text', localized: true, required: true },
            { name: 'heroTitle', type: 'text', localized: true, required: true },
            { name: 'heroText', type: 'textarea', localized: true, required: true },
            { name: 'aboutTitle', type: 'text', localized: true, required: true },
            {
              name: 'aboutParagraphs',
              type: 'array',
              labels: { singular: 'Paragraph', plural: 'Paragraphs' },
              fields: [{ name: 'text', type: 'textarea', localized: true, required: true }],
            },
          ],
        },
        {
          label: 'Contact',
          fields: [
            {
              name: 'address',
              type: 'group',
              fields: [
                { name: 'street', type: 'text', localized: true, required: true },
                {
                  type: 'row',
                  fields: [
                    { name: 'city', type: 'text', localized: true, required: true },
                    { name: 'postalCode', type: 'text', required: true },
                    { name: 'country', type: 'text', localized: true, required: true },
                  ],
                },
                {
                  name: 'mapsUrl',
                  type: 'text',
                  required: true,
                  admin: { description: 'Google Maps link used for "Get directions".' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'phone',
                  type: 'text',
                  required: true,
                  admin: { description: 'Display form, e.g. "2541 181818".' },
                },
                {
                  name: 'phoneE164',
                  type: 'text',
                  required: true,
                  admin: { description: 'International format for tel: links, e.g. "+302541181818".' },
                },
              ],
            },
            { name: 'email', type: 'email' },
            {
              name: 'social',
              type: 'group',
              fields: [
                { name: 'instagram', type: 'text' },
                { name: 'facebook', type: 'text' },
              ],
            },
            {
              name: 'deliveryLinks',
              type: 'array',
              labels: { singular: 'Delivery link', plural: 'Delivery links' },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'name', type: 'text', required: true },
                    { name: 'url', type: 'text', required: true },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Opening hours',
          fields: [
            {
              name: 'hours',
              type: 'array',
              required: true,
              minRows: 7,
              maxRows: 7,
              labels: { singular: 'Day', plural: 'Days' },
              admin: {
                description: 'Exactly one row per day of the week. Times are 24h, Europe/Athens.',
                initCollapsed: false,
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'day',
                      type: 'select',
                      required: true,
                      options: DAY_OPTIONS,
                      admin: { width: '30%' },
                    },
                    {
                      name: 'closed',
                      type: 'checkbox',
                      defaultValue: false,
                      admin: { width: '20%' },
                    },
                    {
                      name: 'open',
                      type: 'text',
                      validate: validateTime,
                      admin: { condition: notClosed, placeholder: '06:00', width: '25%' },
                    },
                    {
                      name: 'close',
                      type: 'text',
                      validate: validateTime,
                      admin: { condition: notClosed, placeholder: '21:00', width: '25%' },
                    },
                  ],
                },
              ],
            },
            { name: 'hoursNote', type: 'text', localized: true },
          ],
        },
      ],
    },
  ],
}
