ARG ROWINSELF_UI_VERSION=0.0.1

FROM node:14-bullseye AS builder

ARG ROWINSELF_UI_VERSION

LABEL org.opencontainers.image.title="rowinself-ui" \
      org.opencontainers.image.version="${ROWINSELF_UI_VERSION}"

WORKDIR /app

COPY package*.json ./
RUN npm ci --legacy-peer-deps

COPY . .

ENV SASS_IMPL=sass
ENV NODE_ENV=production
ENV ROWINSELF_UI_VERSION=${ROWINSELF_UI_VERSION}

RUN node build/bin/iconInit.js && \
    node build/bin/build-entry.js && \
    node build/bin/i18n.js && \
    node build/bin/version.js && \
    npm run build:theme && \
    npm run build:utils && \
    npx webpack --config build/webpack.demo.js

FROM node:14-alpine AS mock-server

ARG ROWINSELF_UI_VERSION

LABEL org.opencontainers.image.title="rowinself-ui-mock" \
      org.opencontainers.image.version="${ROWINSELF_UI_VERSION}"

WORKDIR /app

COPY --from=builder /app/build/bin/mock-server.js /app/build/bin/mock-server.js
COPY --from=builder /app/examples/mock /app/examples/mock

EXPOSE 3001

CMD ["node", "/app/build/bin/mock-server.js"]

FROM nginx:alpine AS production

ARG ROWINSELF_UI_VERSION

LABEL org.opencontainers.image.title="rowinself-ui-docs" \
      org.opencontainers.image.version="${ROWINSELF_UI_VERSION}"

COPY --from=builder /app/examples/rowinself-ui /usr/share/nginx/html

COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
