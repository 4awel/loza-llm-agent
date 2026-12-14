import type { ProfileDto } from '@/core/user/dto/profile.dto';
export interface AuthSession {
  token: string;
  user: ProfileDto;
}
