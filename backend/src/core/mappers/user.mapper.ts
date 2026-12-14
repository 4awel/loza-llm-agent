import type { User as PrismaUser } from '@prisma/client';
import { User } from '@/core/entity/user.entity';

export class PrismaUserMapper {
  static toEntity(this: void, row: PrismaUser): User {
    return new User({
      id: row.id,
      email: row.email,
      name: row.name,
      password: row.password,
      manager: row.manager,
    });
  }
}
