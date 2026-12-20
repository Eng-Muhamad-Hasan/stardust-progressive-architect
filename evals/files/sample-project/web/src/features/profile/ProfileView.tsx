'use client';

import { useEffect, useState } from 'react';
import LoadingSpinner from '@/components/loadingspinner';
import UserAvatar from '@/components/user-avatar';
import { useDocumentTitle } from '@/hooks/usedocumenttitle';
import { useToggle } from '@/hooks/use_toggle';
import { capitalize } from '@/utils/StringUtils';
import ProfileForm from './ProfileForm';
import { displayName, loadProfile, saveProfile, toUser, type Profile as ProfileData, type ProfileInput } from './profile';

export default function ProfileView() {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const editing = useToggle(false);

  useDocumentTitle(profile ? displayName(profile) : 'Profile');

  useEffect(() => {
    let cancelled = false;
    loadProfile()
      .then((loaded) => {
        if (!cancelled) setProfile(loaded);
      })
      .catch((loadError: Error) => {
        if (!cancelled) setError(loadError.message);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSubmit = async (input: ProfileInput) => {
    if (!profile) return;
    setSaving(true);
    setError(null);
    try {
      setProfile(await saveProfile(profile.id, input));
      editing.close();
    } catch (saveError) {
      setError((saveError as Error).message);
    } finally {
      setSaving(false);
    }
  };

  if (error && !profile) {
    return <p className="form-error">We could not load your profile. {error}</p>;
  }
  if (!profile) {
    return <LoadingSpinner label="Loading your profile…" />;
  }

  return (
    <section className="card profile">
      <header className="profile__header">
        <UserAvatar user={toUser(profile)} size={56} />
        <div>
          <h1>{displayName(profile)}</h1>
          <p className="text-muted">
            {profile.email} · {capitalize(profile.role)}
          </p>
        </div>
      </header>

      {error ? <p className="form-error">{error}</p> : null}

      {editing.on ? (
        <ProfileForm profile={profile} saving={saving} onSubmit={handleSubmit} onCancel={editing.close} />
      ) : (
        <div className="card__body">
          <dl className="profile__details">
            <dt>Phone</dt>
            <dd>{profile.phone || 'Not set'}</dd>
            <dt>Shipping address</dt>
            <dd>{profile.shippingAddress || 'Not set'}</dd>
            <dt>Region</dt>
            <dd>{profile.shippingRegion || 'Not set'}</dd>
            <dt>Offers by email</dt>
            <dd>{profile.marketingOptIn ? 'Yes' : 'No'}</dd>
          </dl>
          <button type="button" className="btn btn-secondary" onClick={editing.open}>
            Edit profile
          </button>
        </div>
      )}
    </section>
  );
}
