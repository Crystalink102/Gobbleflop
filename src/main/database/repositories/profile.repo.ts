import { getDb } from '../connection';

export interface UserProfile {
  id: number;
  display_name: string | null;
  date_of_birth: string | null;
  gender: string | null;
  height_cm: number | null;
  activity_level: string;
  theme: string;
  unit_system: string;
  created_at: string;
  updated_at: string;
}

export function getProfile(): UserProfile {
  return getDb().prepare('SELECT * FROM user_profile WHERE id = 1').get() as UserProfile;
}

export function updateProfile(data: Partial<UserProfile>): UserProfile {
  const fields = Object.keys(data).filter(k => k !== 'id' && k !== 'created_at');
  if (fields.length === 0) return getProfile();
  const sets = fields.map(f => `${f} = @${f}`).join(', ');
  getDb().prepare(`UPDATE user_profile SET ${sets}, updated_at = datetime('now') WHERE id = 1`).run(data);
  return getProfile();
}
