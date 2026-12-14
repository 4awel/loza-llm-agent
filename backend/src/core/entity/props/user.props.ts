export interface UserProps {
  readonly id: string;
  readonly email: string;
  readonly name: string;
  readonly password: string;
  readonly manager: boolean;
}
