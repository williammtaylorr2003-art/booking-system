$env:DATABASE_URL = "postgresql://neondb_owner:npg_notpQ2uH1hsx@ep-weathered-bar-a7t1m9bt-pooler.ap-southeast-2.aws.neon.tech/neondb?sslmode=require"
Write-Host "DATABASE_URL set!"
npx prisma db push
npx ts-node --compiler-options '{""module"":""CommonJS""}' prisma/seed.ts
