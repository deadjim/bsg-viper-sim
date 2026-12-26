import * as T from 'three'

// Yard stores one non-indexed batch per material. Keep complete panels and
// exclude small trim from distant silhouettes when the GPU is over budget.
export function adaptiveDetail(scene: T.Scene) {
  const levels: { mesh: T.Mesh; full: T.BufferGeometry; light: T.BufferGeometry }[] = []
  scene.traverse((obj) => {
    if (!(obj instanceof T.Mesh)) return
    const full: T.BufferGeometry = obj.geometry
    const sizes: number[] | undefined = full.userData.partSizes
    if (!sizes || sizes.length < 2 || full.index) return
    const pos = full.attributes.position
    const box = new T.Box3(),
      point = new T.Vector3(),
      span = new T.Vector3()
    const index: number[] = []
    let offset = 0
    for (const count of sizes) {
      box.makeEmpty()
      for (let i = 0; i < count; i++) box.expandByPoint(point.fromBufferAttribute(pos, offset + i))
      box.getSize(span)
      const far = box.getCenter(point).length() > 34
      const limit = far ? 2.4 : 0.46
      if (span.length() > limit && (!far || span.x * span.y + span.y * span.z + span.x * span.z > 2.2)) {
        for (let i = 0; i < count; i++) index.push(offset + i)
      }
      offset += count
    }
    if (index.length > pos.count * 0.85) return
    const light = new T.BufferGeometry()
    for (const key in full.attributes) light.setAttribute(key, full.attributes[key])
    light.setIndex(index)
    full.computeBoundingSphere()
    light.boundingSphere = full.boundingSphere
    levels.push({ mesh: obj, full, light })
  })
  return (low: boolean) => {
    for (const level of levels) level.mesh.geometry = low ? level.light : level.full
  }
}
