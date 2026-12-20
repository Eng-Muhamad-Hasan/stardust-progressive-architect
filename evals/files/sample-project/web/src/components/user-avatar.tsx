import type { User } from '@/types/User';
import { initials } from '@/utils/StringUtils';

interface UserAvatarProps {
  user: Pick<User, 'name' | 'avatarUrl'>;
  size?: number;
}

export default function UserAvatar({ user, size = 32 }: UserAvatarProps) {
  if (user.avatarUrl) {
    return <img className="avatar" src={user.avatarUrl} alt={user.name} width={size} height={size} />;
  }
  return (
    <span className="avatar avatar--initials" style={{ width: size, height: size }} aria-label={user.name}>
      {initials(user.name)}
    </span>
  );
}
