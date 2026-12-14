import type { PendingProps } from '@/core/entity/props/pending.props';

export class Pending {
  constructor(private readonly props: PendingProps) {}
  get id(): string {
    return this.props.id;
  }
  get userId(): string {
    return this.props.userId;
  }
  get code(): string | null {
    return this.props.code;
  }
  get before(): string {
    return this.props.before;
  }
  get after(): string {
    return this.props.after;
  }
  get ownerAtPreview(): string | null {
    return this.props.ownerAtPreview;
  }
}
