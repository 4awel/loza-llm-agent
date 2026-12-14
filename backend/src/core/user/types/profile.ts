import type { UserProps } from '@/core/entity/props/user.props';
export type Profile = Pick<UserProps, 'id' | 'email' | 'name' | 'manager'>;
