# Etapa de construccion
FROM node:20-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

# Argumentos de construccion para modo mock (por defecto true para desacoplamiento)
ARG VITE_MOCK_LIBROS=true
ARG VITE_MOCK_VENTAS=true

ENV VITE_MOCK_LIBROS=$VITE_MOCK_LIBROS
ENV VITE_MOCK_VENTAS=$VITE_MOCK_VENTAS

RUN npm run build

# Etapa de produccion con Nginx
FROM nginx:alpine

COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
