import { otelSdk } from './otel.mjs'
import { createCluster } from '@redis/client'

try {
  // Create Redis client
  const client = createCluster({
    rootNodes: [
      {url: 'redis://localhost:6379',}
    ],
    defaults: {}
  })

  client.on('connect', () => console.info('The Redis cluster has successfully connected and is ready to use'))
  client.on('disconnect', () => console.info('The Redis cluster has disconnected'))
  client.on('error', (error) => console.info('The Redis cluster has errored', {error}))
  client.on('node-ready', (node) => console.info('A Redis cluster node is ready to establish a connection', {node}))
  client.on('node-connect', (node) => console.info('A Redis cluster node has connected', {node}))
  client.on('node-reconnecting', (node) =>
    console.info('A Redis cluster node is attempting to reconnect after an error', {node}),
  )
  client.on('node-disconnect', (node) => console.info('A Redis cluster node has disconnected', {node}))
  client.on('node-error', (error, node) => console.warn('A Redis cluster node has errored', {error, node}))

  await client.connect()

  // Issue commands
  const key = 'test-key'
  const costOfOperation = 100

  console.log('Executing ZREMRANGEBYSCORE and ZCARD as a transaction...')
  const [_, cost] = await client.multi()
    .ZREMRANGEBYSCORE(key, '-inf', new Date().setHours(new Date().getHours() - 1).valueOf())
    .ZCARD(key)
    .execTyped()
  console.log('Executed ZREMRANGEBYSCORE and ZCARD as a transaction')
  console.log(`Result of ZCARD: ${cost}`)

  const now = new Date().valueOf()
  const members = [...Array(costOfOperation).keys()].map((_, index) => {
    return {
      score: now,
      value: `${now.toString(16)}${index}`,
    }
  })

  console.log('Executing ZADD and EXPIRE as a pipeline...')

  await Promise.all([
    // Add member to the sorted set
    // https://redis.io/docs/latest/commands/zadd/
    client.ZADD(key, members),
    // Mark the key for expiry so Redis removes it if this user doesn't make a request within the defined period
    // https://redis.io/docs/latest/commands/expire/
    client.EXPIRE(key, 3600),
  ])

  console.log('Executed ZADD and EXPIRE as a pipeline')

  console.log("Shutting down OTel SDK...")
  await otelSdk.shutdown()
  console.log("OTel SDK shut down")
  process.exit(0)
} catch (e) {
  console.error(e)
  process.exit(1)
}
