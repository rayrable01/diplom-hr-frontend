import type { FC } from 'react';
import type { User } from '@/types/auth';
import Panel from '@/ui/Panel/Panel';

interface UserProfileCardProps {
  user: User;
}

export const UserProfileCard: FC<UserProfileCardProps> = ({ user }) => (
  <Panel as="article">
    <h2>{user.fullName}</h2>
    <p>
      {user.email} · {user.role === 'hr' ? 'Рекрутер' : 'Соискатель'}
    </p>
  </Panel>
);

export default UserProfileCard;
