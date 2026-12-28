FROM node:26-alpine
WORKDIR /app
RUN apk add --no-cache su-exec
RUN npm install --global corepack && corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm build
ENV NODE_ENV=production PORT=8787 DATA_DIR=/data
VOLUME /data
EXPOSE 8787
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1:8787/api/health || exit 1
ENTRYPOINT ["./docker-entrypoint.sh"]
CMD ["node_modules/.bin/tsx", "server/index.ts"]
