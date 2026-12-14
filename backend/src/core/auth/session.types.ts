import type { Request } from 'express';
import type { Profile } from '@/core/user/types/profile';
export type SessionRequest = Request & { user: Profile };
