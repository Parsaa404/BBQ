# Stage 1: Build NestJS application
FROM node:18-alpine AS builder

WORKDIR /usr/src/app

COPY package*.json ./
COPY prisma ./prisma/

# Install packages
RUN npm ci

# Generate Prisma Client
RUN npx prisma generate

COPY . .

# Build application
RUN npm run build

# Prune devDependencies
RUN npm prune --production

# Stage 2: Runtime image
FROM node:18-alpine AS runner

WORKDIR /usr/src/app

ENV NODE_ENV=production

# Copy built bundles and dependencies
COPY --from=builder /usr/src/app/package*.json ./
COPY --from=builder /usr/src/app/node_modules ./node_modules
COPY --from=builder /usr/src/app/dist ./dist
COPY --from=builder /usr/src/app/prisma ./prisma
COPY --from=builder /usr/src/app/uploads ./uploads

# Expose API Port
EXPOSE 5000

CMD ["node", "dist/src/main.js"]
