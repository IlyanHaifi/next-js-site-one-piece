-- CreateEnum
CREATE TYPE "Rang" AS ENUM ('S', 'A', 'B', 'C', 'D');

-- CreateTable
CREATE TABLE "tier_list" (
    "id" TEXT NOT NULL,
    "titre" TEXT NOT NULL,
    "description" TEXT,
    "auteurId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tier_list_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "classement" (
    "id" TEXT NOT NULL,
    "tierListId" TEXT NOT NULL,
    "personnageId" TEXT NOT NULL,
    "rang" "Rang" NOT NULL,
    "position" INTEGER NOT NULL,

    CONSTRAINT "classement_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "tier_list_auteurId_idx" ON "tier_list"("auteurId");

-- CreateIndex
CREATE INDEX "classement_tierListId_idx" ON "classement"("tierListId");

-- CreateIndex
CREATE UNIQUE INDEX "classement_tierListId_personnageId_key" ON "classement"("tierListId", "personnageId");

-- AddForeignKey
ALTER TABLE "tier_list" ADD CONSTRAINT "tier_list_auteurId_fkey" FOREIGN KEY ("auteurId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "classement" ADD CONSTRAINT "classement_tierListId_fkey" FOREIGN KEY ("tierListId") REFERENCES "tier_list"("id") ON DELETE CASCADE ON UPDATE CASCADE;
