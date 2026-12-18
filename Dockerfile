# Stage 1: Build dependencies
FROM node:20.11.1-alpine AS builder
WORKDIR /app

# Salin manifest dan lockfile terlebih dahulu untuk memanfaatkan layer cache Docker
COPY package*.json ./
RUN npm ci --omit=dev

# Salin source code setelah instalasi dependensi
COPY . .

# Stage 2: Runtime image yang ringan
FROM node:20.11.1-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/index.js ./

EXPOSE 3000
USER node

CMD ["node", "index.js"]
