FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --legacy-peer-deps
COPY . .
ENV NODE_ENV=production
EXPOSE 3000
# Build runtime par hota hai, kyunki .env (JWT_SECRET etc.) image mein copy nahi hoti
CMD ["sh", "-c", "npm run build && npm run start -- -p 3000"]
