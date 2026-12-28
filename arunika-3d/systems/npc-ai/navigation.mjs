import { Pathfinding } from '../../vendor/three-pathfinding.mjs'
import { Vector3 } from '../../vendor/three.mjs'
export { route } from './grid.mjs'
export function navmesh(geometry, zone = 'level') {
  const nav = new Pathfinding()
  nav.setZoneData(zone, Pathfinding.createZone(geometry))
  return (start, end) => {
    const a = new Vector3(start.x, start.y, start.z),
      b = new Vector3(end.x, end.y, end.z)
    const group = nav.getGroup(zone, a)
    if (group === null || group !== nav.getGroup(zone, b)) return []
    return nav.findPath(a, b, zone, group) || []
  }
}
