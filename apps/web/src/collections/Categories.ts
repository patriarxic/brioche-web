import type { CollectionConfig } from 'payload'

import { editorAccess } from './access'
import { revalidateCollectionChange, revalidateCollectionDelete } from '../hooks/revalidate'

export const Categories: CollectionConfig = {
  slug: 'categories',
  labels: { singular: 'Category', plural: 'Categories' },
  access: editorAccess,
  admin: {
    useAsTitle: 'title',
    group: 'Menu',
    defaultColumns: ['title', 'slug', 'section', 'order'],
  },
  defaultSort: 'order',
  hooks: {
    afterChange: [revalidateCollectionChange('menu')],
    afterDelete: [revalidateCollectionDelete('menu')],
  },
  fields: [
    { name: 'title', type: 'text', localized: true, required: true },
    {
      name: 'slug',
      type: 'text',
      unique: true,
      required: true,
      index: true,
      admin: {
        position: 'sidebar',
        description: 'Stable URL anchor, same in every language (e.g. "tsourekia"). Avoid changing it.',
      },
    },
    {
      name: 'section',
      type: 'select',
      required: true,
      options: [
        { label: 'Drinks', value: 'drinks' },
        { label: 'Savory', value: 'savory' },
        { label: 'Sweet', value: 'sweet' },
        { label: 'Fridge', value: 'fridge' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'order',
      type: 'number',
      defaultValue: 0,
      admin: { position: 'sidebar', description: 'Lower numbers appear first.' },
    },
    {
      name: 'note',
      type: 'text',
      localized: true,
      admin: { description: 'Optional note shown under the category title.' },
    },
  ],
}
