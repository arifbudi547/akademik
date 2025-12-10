/*
  Warnings:

  - You are about to drop the column `email` on the `Mahasiswa` table. All the data in the column will be lost.
  - You are about to drop the column `password` on the `Mahasiswa` table. All the data in the column will be lost.
  - You are about to drop the column `role` on the `Mahasiswa` table. All the data in the column will be lost.
  - You are about to drop the `Jurusan` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Matkul` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[nim]` on the table `Mahasiswa` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `nim` to the `Mahasiswa` table without a default value. This is not possible if the table is not empty.
  - Added the required column `semester` to the `Mahasiswa` table without a default value. This is not possible if the table is not empty.

*/
-- AlterEnum
ALTER TYPE "Role" ADD VALUE 'PUBLIC';

-- DropIndex
DROP INDEX "Mahasiswa_email_key";

-- AlterTable
ALTER TABLE "Mahasiswa" DROP COLUMN "email",
DROP COLUMN "password",
DROP COLUMN "role",
ADD COLUMN     "matakuliahId" INTEGER,
ADD COLUMN     "nim" TEXT NOT NULL,
ADD COLUMN     "semester" INTEGER NOT NULL;

-- DropTable
DROP TABLE "Jurusan";

-- DropTable
DROP TABLE "Matkul";

-- CreateTable
CREATE TABLE "User" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'USER',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Matakuliah" (
    "id" SERIAL NOT NULL,
    "nama" TEXT NOT NULL,
    "sks" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Matakuliah_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Mahasiswa_nim_key" ON "Mahasiswa"("nim");

-- AddForeignKey
ALTER TABLE "Mahasiswa" ADD CONSTRAINT "Mahasiswa_matakuliahId_fkey" FOREIGN KEY ("matakuliahId") REFERENCES "Matakuliah"("id") ON DELETE SET NULL ON UPDATE CASCADE;
