# Build context: simulasi/sk1-dependency-hell
# Contoh build: docker build -f service-b/Dockerfile -t service-b:1.0.0 .
FROM node:20.11.1-alpine AS builder
WORKDIR /workspace
COPY packages/libx-v2 ./packages/libx-v2
WORKDIR /workspace/service-b
COPY service-b/package*.json ./
RUN npm ci --omit=dev
COPY service-b/index.js ./

FROM node:20.11.1-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /workspace/service-b/node_modules ./node_modules
COPY --from=builder /workspace/packages/libx-v2 /workspace/packages/libx-v2
COPY --from=builder /workspace/service-b/package.json ./
COPY --from=builder /workspace/service-b/index.js ./
USER node
CMD ["node", "index.js"]
