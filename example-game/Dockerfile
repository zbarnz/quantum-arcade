FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json ./
RUN npm ci
COPY server.js index.html ./
USER node
CMD ["node", "server.js"]
