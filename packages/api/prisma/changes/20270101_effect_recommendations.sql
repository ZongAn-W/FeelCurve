-- 管理员调整的效果库推荐顺序。没有记录时，前端使用代码里的默认推荐顺序。
CREATE TABLE IF NOT EXISTS "EffectRecommendation" (
  "id" INTEGER NOT NULL PRIMARY KEY,
  "slugs" TEXT NOT NULL,
  "updatedAt" DATETIME NOT NULL
);
