FROM node:22-alpine
WORKDIR /app
ENV DATA_DIR=/data PORT=8787
COPY package.json ./
COPY src ./src
COPY public ./public
EXPOSE 8787
CMD ["node", "src/server.js"]
