FROM node:22-alpine
WORKDIR /app
COPY server.js games.js chat.js tc.js shop.js business.js store.js ./
COPY public ./public
ENV DATA_DIR=/data PORT=8080
CMD ["node", "server.js"]
