import type { MessageProps } from '@/core/entity/props/message.props';

export class Message {
  constructor(private readonly props: MessageProps) {}
  get id(): number {
    return this.props.id;
  }
  get userId(): string {
    return this.props.userId;
  }
  get author(): string {
    return this.props.author;
  }
  get text(): string {
    return this.props.text;
  }
  get source(): string | null {
    return this.props.source;
  }
  get createdAt(): Date {
    return this.props.createdAt;
  }
}
