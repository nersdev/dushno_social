/*
  Warnings:

  - A unique constraint covering the columns `[authorId,friendId]` on the table `Chat` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `friendId` to the `Message` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Message" ADD COLUMN     "friendId" INTEGER NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Chat_authorId_friendId_key" ON "Chat"("authorId", "friendId");

-- AddForeignKey
ALTER TABLE "Message" ADD CONSTRAINT "Message_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Message" ADD CONSTRAINT "Message_friendId_fkey" FOREIGN KEY ("friendId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
