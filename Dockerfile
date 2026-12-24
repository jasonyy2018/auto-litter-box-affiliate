FROM node:22-alpine AS builder

# Install dependencies required by Prisma (fall back to a China mirror if the default CDN fails)
RUN apk add --no-cache openssl || (sed -i -E 's#https?://[^/]+(/alpine)?/#https://mirrors.ustc.edu.cn/alpine/#g' /etc/apk/repositories && apk add --no-cache openssl)
RUN npm install -g pnpm@10

WORKDIR /app

# Copy package files
COPY package.json pnpm-lock.yaml* ./

# Install dependencies
RUN pnpm install --no-frozen-lockfile

# Copy the rest of the application
COPY . .

# Generate Prisma Client
RUN npx prisma generate

# Build the application
RUN pnpm build

# ---
FROM node:22-alpine AS runner

# Install dependencies required by Prisma (fall back to a China mirror if the default CDN fails)
RUN apk add --no-cache openssl || (sed -i -E 's#https?://[^/]+(/alpine)?/#https://mirrors.ustc.edu.cn/alpine/#g' /etc/apk/repositories && apk add --no-cache openssl)
RUN npm install -g pnpm@10

WORKDIR /app

# Set environment to production
ENV NODE_ENV=production

# Copy necessary files from builder
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/public ./public
COPY --from=builder /app/data ./data

# Bind standalone server on all interfaces inside the container
ENV HOSTNAME=0.0.0.0
ENV PORT=3000

# Expose the production port
EXPOSE 3000

# Start the application in production mode
CMD ["node", "server.js"]
