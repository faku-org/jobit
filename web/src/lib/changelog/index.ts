/**
 * Junta las entradas del changelog y las ordena de la más nueva a la más vieja.
 * Lo escribe `bun run changelog`; no lo edites a mano: agregá las entradas en
 * `entries/<versión>.ts` y regeneralo. La prueba del check falla si quedó viejo.
 */

import { entry as v0_48_0 } from './entries/0.48.0.ts'
import { entry as v0_47_0 } from './entries/0.47.0.ts'
import { entry as v0_46_0 } from './entries/0.46.0.ts'
import { entry as v0_45_0 } from './entries/0.45.0.ts'
import { entry as v0_42_0 } from './entries/0.42.0.ts'
import { entry as v0_33_0 } from './entries/0.33.0.ts'
import { entry as v0_32_0 } from './entries/0.32.0.ts'
import { entry as v0_31_0 } from './entries/0.31.0.ts'
import { entry as v0_30_0 } from './entries/0.30.0.ts'
import { entry as v0_29_1 } from './entries/0.29.1.ts'
import { entry as v0_29_0 } from './entries/0.29.0.ts'
import { entry as v0_28_0 } from './entries/0.28.0.ts'
import { entry as v0_27_0 } from './entries/0.27.0.ts'
import { entry as v0_24_0 } from './entries/0.24.0.ts'
import { entry as v0_23_0 } from './entries/0.23.0.ts'
import { entry as v0_22_0 } from './entries/0.22.0.ts'
import type { ChangelogEntry } from './changelog.ts'

/** De la más nueva a la más vieja. */
export const CHANGELOG: readonly ChangelogEntry[] = [
  v0_48_0,
  v0_47_0,
  v0_46_0,
  v0_45_0,
  v0_42_0,
  v0_33_0,
  v0_32_0,
  v0_31_0,
  v0_30_0,
  v0_29_1,
  v0_29_0,
  v0_28_0,
  v0_27_0,
  v0_24_0,
  v0_23_0,
  v0_22_0,
]

/** La que está publicada: la primera de la lista. */
export const LATEST: ChangelogEntry = CHANGELOG[0]!

export const latestVersion: string = LATEST.version
