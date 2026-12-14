import type { Profile } from '@/core/user/types/profile';
import type { ProfileDto } from '@/core/user/dto/profile.dto';
export class ProfileTransformer {
  static toResponse({ id, name, email, manager }: Profile): ProfileDto {
    return { id, name, email, manager };
  }
}
