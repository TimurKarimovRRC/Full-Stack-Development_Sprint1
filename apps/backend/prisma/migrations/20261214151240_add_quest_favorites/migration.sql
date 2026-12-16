-- CreateTable
CREATE TABLE "quest_favorites" (
    "userId" TEXT NOT NULL,
    "questId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "quest_favorites_pkey" PRIMARY KEY ("userId", "questId")
);

-- CreateIndex
CREATE INDEX "quest_favorites_questId_idx" ON "quest_favorites"("questId");

-- AddForeignKey
ALTER TABLE "quest_favorites" ADD CONSTRAINT "quest_favorites_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quest_favorites" ADD CONSTRAINT "quest_favorites_questId_fkey" FOREIGN KEY ("questId") REFERENCES "Quest"("id") ON DELETE CASCADE ON UPDATE CASCADE;
