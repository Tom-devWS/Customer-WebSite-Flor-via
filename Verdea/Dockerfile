FROM node:24-bookworm-slim AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --ignore-scripts
COPY . .
RUN node node_modules/@sveltejs/kit/svelte-kit.js sync && npm run build
FROM node:24-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production LM_DATA=/data PORT=10000
COPY --from=builder /app/build ./build
COPY --from=builder /app/src/lib/*.js ./src/lib/
COPY package.json apercu.js api.js mail.js ./
RUN mkdir -p /data && chown node:node /data
USER node
EXPOSE 10000
CMD ["node","apercu.js","--no-open"]
