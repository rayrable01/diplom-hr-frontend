FROM node:22-alpine AS builder

WORKDIR /app
ENV HUSKY=0
COPY package.json package-lock.json ./
RUN npm ci

COPY . .
ENV VITE_HR_API=/api
RUN npm run build

FROM nginx:stable-alpine@sha256:83cc137be6094da4a311e2882a048eb15d463ff06250f4c05dd611d27468bdce AS runtime

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
