import type { HealthAccess } from '@/entities/health';
import type { Person } from '@/entities/programme';

export function showOnFeet(job: Person['job'] | undefined, access: HealthAccess | null) {
  return access != null && (access !== 'never' || (job != null && job !== 'home'));
}
