-- 邮箱验证码：注册与找回密码共用，验证成功后删除。
CREATE TABLE "EmailCode" (
  "email" TEXT NOT NULL,
  "purpose" TEXT NOT NULL,
  "codeHash" TEXT NOT NULL,
  "expiresAt" DATETIME NOT NULL,
  "attempts" INTEGER NOT NULL DEFAULT 0,
  "sends" INTEGER NOT NULL DEFAULT 1,
  "windowStartedAt" DATETIME NOT NULL,
  "sentAt" DATETIME NOT NULL,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY ("email", "purpose")
);
CREATE INDEX "EmailCode_expiresAt_idx" ON "EmailCode"("expiresAt");
