export interface PendingProps {
  readonly id: string;
  readonly userId: string;
  readonly code: string | null;
  readonly before: string;
  readonly after: string;
  readonly ownerAtPreview: string | null;
}
