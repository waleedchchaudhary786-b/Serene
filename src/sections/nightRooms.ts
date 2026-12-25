import type { SceneKind } from './scenes'

/** Two rooms are painted for daylight; after dark they wear these colours instead. */
export const nightRooms: Record<string, { bg: string; fg: string; scene: SceneKind }> = {
  '/understand': { bg: '#204740', fg: '#f3ecdf', scene: 'understandNight' },
  '/lifestyle': { bg: '#3a4a3f', fg: '#eef0e4', scene: 'lifestyleNight' },
}
