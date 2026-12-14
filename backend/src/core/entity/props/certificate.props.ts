export interface CertificateProps {
  readonly code: string;
  readonly buyerId: string;
  readonly ownerId: string | null;
  readonly name: string | null;
  readonly plateMade: boolean;
  readonly orderStatus: string;
  readonly payment: string;
  readonly photo: string;
  readonly cabinet: string;
  readonly telegram: string;
  readonly retryAt: Date | null;
}
