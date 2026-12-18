# Build context: simulasi/sk1-dependency-hell
# Contoh build: docker build -f service-a/Dockerfile -t service-a:1.0.0 .
FROM node:20.11.1-alpine AS builder
WORKDIR /workspace
COPY packages/libx-v1 ./packages/libx-v1
WORKDIR /workspace/service-a
COPY service-a/package*.json ./
RUN npm ci --omit=dev
COPY service-a/index.js ./

FROM node:20.11.1-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /workspace/service-a/node_modules ./node_modules
COPY --from=builder /workspace/packages/libx-v1 /workspace/packages/libx-v1
COPY --from=builder /workspace/service-a/package.json ./
COPY --from=builder /workspace/service-a/index.js ./
USER node
CMD ["node", "index.js"]
