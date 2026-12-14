import type { CertificateProps } from '@/core/entity/props/certificate.props';

export class Certificate {
  constructor(private readonly props: CertificateProps) {}
  get code(): string {
    return this.props.code;
  }
  get buyerId(): string {
    return this.props.buyerId;
  }
  get ownerId(): string | null {
    return this.props.ownerId;
  }
  get name(): string | null {
    return this.props.name;
  }
  get plateMade(): boolean {
    return this.props.plateMade;
  }
  get orderStatus(): string {
    return this.props.orderStatus;
  }
  get payment(): string {
    return this.props.payment;
  }
  get photo(): string {
    return this.props.photo;
  }
  get cabinet(): string {
    return this.props.cabinet;
  }
  get telegram(): string {
    return this.props.telegram;
  }
  get retryAt(): Date | null {
    return this.props.retryAt;
  }
  canRename(userId: string): boolean {
    return (
      !this.plateMade &&
      !!this.name &&
      (this.ownerId === userId || (!this.ownerId && this.buyerId === userId))
    );
  }
}
