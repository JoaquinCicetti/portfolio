FROM caddy:2-builder-alpine AS build
RUN xcaddy build --with github.com/caddyserver/replace-response@80962887e4c6

FROM caddy:2-alpine
COPY --from=build /usr/bin/caddy /usr/bin/caddy
COPY Caddyfile /etc/caddy/Caddyfile
VOLUME /srv/sites
