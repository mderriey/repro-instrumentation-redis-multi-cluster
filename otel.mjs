import {RedisInstrumentation} from "@opentelemetry/instrumentation-redis";
import {defaultResource, resourceFromAttributes} from "@opentelemetry/resources";
import { ATTR_SERVICE_NAMESPACE } from '@opentelemetry/semantic-conventions/incubating'
import { ATTR_SERVICE_NAME } from '@opentelemetry/semantic-conventions'
import { NodeSDK } from '@opentelemetry/sdk-node'

const instrumentations = [
  new RedisInstrumentation()
]

const resource = defaultResource().merge(
  resourceFromAttributes({
    [ATTR_SERVICE_NAME]: 'repro-instrumentation-redis-multi-cluster',
  }),
)

export const otelSdk = new NodeSDK({
  resource,
  instrumentations,
})

console.log('Starting OTel SDK...')
otelSdk.start()
console.log('Started OTel SDK')
