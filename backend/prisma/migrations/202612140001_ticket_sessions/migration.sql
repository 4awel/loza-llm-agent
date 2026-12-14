BEGIN;

ALTER TABLE "Ticket"
  ADD COLUMN "expiresAt" TIMESTAMP(3),
  ADD COLUMN "waitingForManager" BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN "closedAt" TIMESTAMP(3),
  ADD COLUMN "closedReason" TEXT;

-- Recover the response clock for conversations opened before this migration.
WITH last_reply AS (
  SELECT t.id, MAX(m."createdAt") AS replied
  FROM "Ticket" t LEFT JOIN "Message" m
    ON m."userId" = t."userId" AND m.author = 'manager' AND m."createdAt" >= t."createdAt"
  GROUP BY t.id
), activity AS (
  SELECT t.id, r.replied, MIN(m."createdAt") AS waiting
  FROM "Ticket" t JOIN last_reply r ON r.id = t.id
  LEFT JOIN "Message" m ON m."userId" = t."userId"
    AND m.author = 'client' AND m."createdAt" > r.replied
  GROUP BY t.id, r.replied
)
UPDATE "Ticket" t SET
  "waitingForManager" = a.replied IS NULL OR a.waiting IS NOT NULL,
  "expiresAt" = LEAST(t."createdAt" + interval '2 hours',
    CASE WHEN a.replied IS NULL THEN t."createdAt" + interval '10 minutes'
         WHEN a.waiting IS NOT NULL THEN a.waiting + interval '10 minutes'
         ELSE a.replied + interval '30 minutes' END)
FROM activity a WHERE a.id = t.id;

ALTER TABLE "Ticket" ALTER COLUMN "expiresAt" SET NOT NULL;
CREATE UNIQUE INDEX "Ticket_active_user_key" ON "Ticket"("userId") WHERE "closedAt" IS NULL;
DROP INDEX "Ticket_userId_key";
CREATE INDEX "Ticket_closedAt_expiresAt_idx" ON "Ticket"("closedAt", "expiresAt");

COMMIT;
