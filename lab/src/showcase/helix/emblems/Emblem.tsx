import type { ProjectForm } from '../../../../shared/types.ts'
import { Bulb } from './Bulb.tsx'
import { Capsule } from './Capsule.tsx'
import { Crystal } from './Crystal.tsx'
import { Globe } from './Globe.tsx'
import { Growcast } from './Growcast.tsx'
import { Hub } from './Hub.tsx'
import { Room } from './Room.tsx'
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
    case 'crystal':
      return <Crystal color={color} />
  }
}
