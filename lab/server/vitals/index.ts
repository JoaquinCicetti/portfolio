import type { VitalsView } from '../../shared/vitals.ts'
import type { Coolify } from '../coolify/index.ts'
import { createVitalsSampler } from './sampler.ts'
import { createServiceWatch } from './services.ts'

export function createVitals(coolify: Coolify) {
  const sampler = createVitalsSampler()
  const services = createServiceWatch(coolify)

  async function view(): Promise<VitalsView> {
    const instance = await sampler.instance()
    const serviceList = await services.list()
    return {
      instance,
      history: sampler.history(),
      services: serviceList,
      mockCoolify: coolify.mock,
    }
  }

  return { view }
}

export type Vitals = ReturnType<typeof createVitals>
