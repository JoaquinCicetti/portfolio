import type { ProjectForm } from '../../../../shared/types.ts'
import { Bubble } from './Bubble.tsx'
import { Bulb } from './Bulb.tsx'
import { Capsule } from './Capsule.tsx'
import { Cocktail } from './Cocktail.tsx'
import { Crystal } from './Crystal.tsx'
import { Drop } from './Drop.tsx'
import { Gauge } from './Gauge.tsx'
import { Globe } from './Globe.tsx'
import { Growcast } from './Growcast.tsx'
import { Hub } from './Hub.tsx'
import { Pages } from './Pages.tsx'
import { Rack } from './Rack.tsx'
import { Room } from './Room.tsx'
import { Signal } from './Signal.tsx'
import { Soft } from './Soft.tsx'
import { Vull } from './Vull.tsx'

export function Emblem({ form, color }: { form: ProjectForm; color: string }) {
  switch (form) {
    case 'globe':
      return <Globe color={color} />
    case 'capsule':
      return <Capsule color={color} />
    case 'room':
      return <Room color={color} />
    case 'soft':
      return <Soft color={color} />
    case 'hub':
      return <Hub color={color} />
    case 'bulb':
      return <Bulb color={color} />
    case 'growcast':
      return <Growcast color={color} />
    case 'vull':
      return <Vull />
    case 'bubble':
      return <Bubble color={color} />
    case 'cocktail':
      return <Cocktail color={color} />
    case 'gauge':
      return <Gauge color={color} />
    case 'rack':
      return <Rack color={color} />
    case 'signal':
      return <Signal color={color} />
    case 'crystal':
      return <Crystal color={color} />
    case 'pages':
      return <Pages color={color} />
    case 'drop':
      return <Drop color={color} />
  }
}
