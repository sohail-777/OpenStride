FROM node:20-alpine AS build
WORKDIR /app
ARG API_URL=http://localhost:4000
ENV API_URL=$API_URL
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production
ARG API_URL=http://localhost:4000
ENV API_URL=$API_URL
COPY --from=build /app ./
EXPOSE 3000
CMD ["npm", "start"]
