import type { UserProps } from '@/core/entity/props/user.props';

export class User {
  constructor(private readonly props: UserProps) {}
  get id(): string {
    return this.props.id;
  }
  get email(): string {
    return this.props.email;
  }
  get name(): string {
    return this.props.name;
  }
  get password(): string {
    return this.props.password;
  }
  get manager(): boolean {
    return this.props.manager;
  }
}
