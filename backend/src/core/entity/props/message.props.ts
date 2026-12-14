export interface MessageProps {
  readonly id: number;
  readonly userId: string;
  readonly author: string;
  readonly text: string;
  readonly source: string | null;
  readonly createdAt: Date;
}
