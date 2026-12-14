FROM node:22-bookworm-slim
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends openssl && rm -rf /var/lib/apt/lists/*
COPY package*.json ./
COPY prisma ./prisma
RUN npm ci && npx --no-install prisma generate
COPY . .
RUN npm run build
EXPOSE 4000
CMD ["sh","-c","npx --no-install prisma migrate deploy && node prisma/seed.cjs && exec node dist/main.js"]
