import type { CollectionConfig } from 'payload'

import { editorAccess } from './access'
import { revalidateCollectionChange, revalidateCollectionDelete } from '../hooks/revalidate'

export const Media: CollectionConfig = {
  slug: 'media',
  access: editorAccess,
  admin: { group: 'Menu' },
  hooks: {
    afterChange: [revalidateCollectionChange('menu')],
    afterDelete: [revalidateCollectionDelete('menu')],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
      localized: true,
    },
  ],
  upload: {
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'],
    imageSizes: [
      { name: 'card', width: 640, height: undefined },
      { name: 'large', width: 1280, height: undefined },
    ],
    adminThumbnail: 'card',
  },
}
