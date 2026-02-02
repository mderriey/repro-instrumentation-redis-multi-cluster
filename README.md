# Introduction

This is a repro for issue <https://github.com/open-telemetry/opentelemetry-js-contrib/issues/3369>.

## Get started

### Start containers

```
docker compose up -d
```

### Initialize Redis cluster

```
docker exec redis-node-1 redis-cli --cluster create host.docker.internal:6379 host.docker.internal:6380 host.docker.internal:6381 host.docker.internal:6382 host.docker.internal:6383 host.docker.internal:6384 --cluster-replicas 1 --cluster-yes
```

### Install npm dependencies

```
npm install
```

### Run the app

```
node --env-file ./.env ./index.mjs
```

### Observe telemetry

Head over to the Aspire dashboard at <http://localhost:18888/traces> and note that no `redis-ZREMRANGEBYSCORE` or `redis-ZCARD` spans appear.
