-- CreateEnum
CREATE TYPE "GuildReputation" AS ENUM ('TRUSTED', 'ELITE', 'BLACKLISTED');

-- CreateTable
CREATE TABLE "FavoriteAdventurer" (
    "userId" TEXT NOT NULL,
    "adventurerId" INTEGER NOT NULL,
    "notes" TEXT,
    "reputation" "GuildReputation" NOT NULL DEFAULT 'TRUSTED',
    "recruitedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FavoriteAdventurer_pkey" PRIMARY KEY ("userId","adventurerId")
);

-- CreateIndex
CREATE INDEX "FavoriteAdventurer_adventurerId_idx" ON "FavoriteAdventurer"("adventurerId");

-- AddForeignKey
ALTER TABLE "FavoriteAdventurer" ADD CONSTRAINT "FavoriteAdventurer_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FavoriteAdventurer" ADD CONSTRAINT "FavoriteAdventurer_adventurerId_fkey" FOREIGN KEY ("adventurerId") REFERENCES "Adventurer"("id") ON DELETE CASCADE ON UPDATE CASCADE;
