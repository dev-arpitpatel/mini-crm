FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

EXPOSE 4000

# Run DB migrations on container start, then boot the API.
CMD ["sh", "-c", "npm run migrate && npm start"]

