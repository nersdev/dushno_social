/*
  Warnings:

  - You are about to drop the column `followerId` on the `Sub` table. All the data in the column will be lost.
  - You are about to drop the column `followingId` on the `Sub` table. All the data in the column will be lost.
  - Added the required column `bloggerId` to the `Sub` table without a default value. This is not possible if the table is not empty.
  - Added the required column `subscriberId` to the `Sub` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "Sub" DROP CONSTRAINT "Sub_followerId_fkey";

-- DropForeignKey
ALTER TABLE "Sub" DROP CONSTRAINT "Sub_followingId_fkey";

-- AlterTable
ALTER TABLE "Sub" DROP COLUMN "followerId",
DROP COLUMN "followingId",
ADD COLUMN     "bloggerId" INTEGER NOT NULL,
ADD COLUMN     "subscriberId" INTEGER NOT NULL;

-- AddForeignKey
ALTER TABLE "Sub" ADD CONSTRAINT "Sub_subscriberId_fkey" FOREIGN KEY ("subscriberId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Sub" ADD CONSTRAINT "Sub_bloggerId_fkey" FOREIGN KEY ("bloggerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
