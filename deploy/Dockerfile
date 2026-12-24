# Stage 1 makes the small photos and builds the site. Stage 2 is only the web server and the finished files.
FROM node:22-alpine AS build
WORKDIR /site
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# The address used in link previews. It wins over the one in .env.
ARG DOMAIN
ENV VITE_SITE_URL=https://$DOMAIN
RUN npm run build

FROM caddy:2-alpine
COPY deploy/Caddyfile /etc/caddy/Caddyfile
COPY --from=build /site/dist /srv
