ALTER TABLE "Machine" ADD COLUMN "seedKey" TEXT;

CREATE UNIQUE INDEX "Machine_seedKey_key" ON "Machine"("seedKey");
