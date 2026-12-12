-- AlterTable
ALTER TABLE "Student" ADD COLUMN     "resume_filename" TEXT,
ADD COLUMN     "resume_url" TEXT,
ALTER COLUMN "linkedin_url" DROP NOT NULL,
ALTER COLUMN "github_url" DROP NOT NULL;

-- Normalize empty optional profile URLs to NULL so multiple empty values are permitted
UPDATE "Student" SET "linkedin_url" = NULL WHERE BTRIM("linkedin_url") = '';
UPDATE "Student" SET "github_url" = NULL WHERE BTRIM("github_url") = '';

-- CreateIndex
CREATE UNIQUE INDEX "Student_linkedin_url_key" ON "Student"("linkedin_url");

-- CreateIndex
CREATE UNIQUE INDEX "Student_github_url_key" ON "Student"("github_url");
