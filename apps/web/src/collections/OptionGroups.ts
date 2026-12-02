import type { CollectionConfig } from 'payload'

import { editorAccess } from './access'
import { revalidateCollectionChange, revalidateCollectionDelete } from '../hooks/revalidate'

export const OptionGroups: CollectionConfig = {
  slug: 'option-groups',
  labels: { singular: 'Option group', plural: 'Option groups' },
  access: editorAccess,
  admin: {
    useAsTitle: 'name',
    group: 'Menu',
    defaultColumns: ['name', 'label', 'updatedAt'],
    description:
      'Reusable customisation groups (size, milk, sugar, extras). Edit one here and every menu item using it is updated.',
  },
  hooks: {
    afterChange: [revalidateCollectionChange('menu')],
    afterDelete: [revalidateCollectionDelete('menu')],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      admin: {
        description:
          'Internal name used to tell groups apart in the admin (not shown to customers), e.g. "Μέγεθος — espresso 1.70/2.20/2.70/3.20".',
      },
    },
    {
      name: 'label',
      type: 'text',
      localized: true,
      required: true,
      admin: { description: 'What customers see, e.g. "Γάλα" / "Milk".' },
    },
    {
      name: 'choices',
      type: 'array',
      required: true,
      minRows: 1,
      labels: { singular: 'Choice', plural: 'Choices' },
      fields: [
        { name: 'label', type: 'text', localized: true, required: true },
        {
          type: 'row',
          fields: [
            {
              name: 'price',
              type: 'number',
              min: 0,
              admin: {
                step: 0.01,
                description: 'Leave empty if the choice does not affect the price.',
              },
            },
            {
              name: 'priceMode',
              type: 'select',
              defaultValue: 'add',
              options: [
                { label: 'Sets the item price (e.g. sizes)', value: 'absolute' },
                { label: 'Added on top (surcharge)', value: 'add' },
              ],
              admin: {
                condition: (_, siblingData) =>
                  siblingData?.price !== undefined &&
                  siblingData?.price !== null &&
                  siblingData?.price !== '',
              },
            },
          ],
        },
      ],
    },
  ],
}
