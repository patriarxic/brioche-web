import type { Access } from 'payload'

export const isLoggedIn: Access = ({ req }) => Boolean(req.user)
export const publicRead: Access = () => true

/** Public read; writes need a logged-in user. */
export const editorAccess = {
  read: publicRead,
  create: isLoggedIn,
  update: isLoggedIn,
  delete: isLoggedIn,
}
