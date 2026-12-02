import type { CollectionConfig } from 'payload'

import { editorAccess } from './access'
import { revalidateCollectionChange, revalidateCollectionDelete } from '../hooks/revalidate'

export const MenuItems: CollectionConfig = {
  slug: 'menu-items',
  labels: { singular: 'Menu item', plural: 'Menu items' },
  access: editorAccess,
  admin: {
    useAsTitle: 'name',
    group: 'Menu',
    defaultColumns: ['name', 'category', 'price', 'available'],
    listSearchableFields: ['name', 'description'],
  },
  defaultSort: 'order',
  hooks: {
    afterChange: [revalidateCollectionChange('menu')],
    afterDelete: [revalidateCollectionDelete('menu')],
  },
  fields: [
    { name: 'name', type: 'text', localized: true, required: true },
    {
      name: 'description',
      type: 'text',
      localized: true,
      admin: { description: 'Short one-line tagline.' },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'price',
          type: 'number',
          required: true,
          min: 0,
          admin: { step: 0.01, description: 'Base ("from") price in EUR.', width: '50%' },
        },
        {
          name: 'category',
          type: 'relationship',
          relationTo: 'categories',
          required: true,
          index: true,
          admin: { width: '50%' },
        },
      ],
    },
    {
      name: 'optionGroups',
      type: 'relationship',
      relationTo: 'option-groups',
      hasMany: true,
      admin: { description: 'Customisation groups shown on this item. Order is preserved.' },
    },
    { name: 'image', type: 'upload', relationTo: 'media' },
    {
      name: 'available',
      type: 'checkbox',
      defaultValue: true,
      admin: { position: 'sidebar', description: 'Unavailable items are hidden from the site.' },
    },
    {
      name: 'featured',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar' },
    },
    {
      name: 'order',
      type: 'number',
      defaultValue: 0,
      admin: { position: 'sidebar', description: 'Lower numbers appear first within the category.' },
    },
  ],
}
