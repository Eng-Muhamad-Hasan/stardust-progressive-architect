import ProfileView from '@/features/profile/ProfileView';

export const metadata = { title: 'Your profile · Orbit' };

export default function ProfilePage() {
  return (
    <div className="page">
      <ProfileView />
    </div>
  );
}
