FROM prometheuscommunity/postgres-exporter:v0.20.1 AS exporter

FROM alpine:3.22

RUN apk add --no-cache curl jq

COPY --from=exporter /bin/postgres_exporter /bin/postgres_exporter
COPY --chmod=755 ./vault-entrypoint.sh /usr/local/bin/vault-entrypoint.sh

USER nobody

EXPOSE 9187

ENTRYPOINT ["/usr/local/bin/vault-entrypoint.sh"]
