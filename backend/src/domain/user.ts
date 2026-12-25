export interface User {
  id: string;
  username: string;
  passwordHash: string;
  isAdmin: boolean;
  createdAt: Date;
}

export type PublicUser = Pick<User, 'id' | 'username' | 'isAdmin'>;

export const toPublicUser = (u: User): PublicUser => ({
  id: u.id,
  username: u.username,
  isAdmin: u.isAdmin,
});
