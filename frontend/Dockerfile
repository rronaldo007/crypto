# Simple Frontend Dockerfile
FROM node:18-alpine AS build

WORKDIR /app

# Copy package files from your my-react-app directory
COPY my-react-app/package*.json ./

# Install dependencies (use npm install instead of npm ci since no lock file exists)
RUN npm install

# Copy source code
COPY my-react-app/ .

# Build the app
RUN npm run build

# Production stage with nginx
FROM nginx:alpine

# Copy built files
COPY --from=build /app/dist /usr/share/nginx/html

# Copy nginx config
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]