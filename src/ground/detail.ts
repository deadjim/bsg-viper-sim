import * as T from 'three'

// Yard stores one non-indexed batch per material. Keep complete panels and
// exclude small trim from distant silhouettes when the GPU is over budget.
export function adaptiveDetail(scene: T.Scene) {
  // Keep the PBR response on pilots, close metalwork and the weapon.
  // The masonry tier can skip environment convolution and use the same
  // albedo and relief with direct and hemisphere light on slow GPUs.
  const debris: { mesh: T.InstancedMesh; count: number }[] = []
  const textures = new Set<T.DataTexture>()
  const surfaces: { mesh: T.Mesh; full: T.MeshStandardMaterial; light: T.MeshLambertMaterial }[] = []
  const levels: { mesh: T.Mesh; full: T.BufferGeometry; light: T.BufferGeometry }[] = []
  scene.traverse((obj) => {
    if (!(obj instanceof T.Mesh)) return
    if (obj instanceof T.InstancedMesh && obj.count > 500) debris.push({ mesh: obj, count: obj.count })
    const mat = obj.material
    if (mat instanceof T.MeshStandardMaterial) {
      for (const map of [mat.map, mat.bumpMap])
        if (map instanceof T.DataTexture && map.userData.cached) textures.add(map)
    }
    const full: T.BufferGeometry = obj.geometry
    const sizes: number[] | undefined = full.userData.partSizes
    // Keep batched inscriptions and Caprica practical lights together.
    // Removing individual lamps disconnects their pavement reflections.
    if (!sizes || sizes.length < 2 || full.index || mat.userData.keepBatch) return
    if (mat instanceof T.MeshStandardMaterial && mat.roughness >= 0.92 && mat.metalness < 0.3 && mat.map) {
      const light = new T.MeshLambertMaterial({
        color: mat.color,
        map: mat.map,
        vertexColors: mat.vertexColors,
        bumpMap: mat.bumpMap,
        bumpScale: mat.bumpScale,
        side: mat.side,
        emissive: mat.userData.sunBaked ? 0x281d13 : 0x11141b,
      })
      light.onBeforeCompile = mat.onBeforeCompile
      surfaces.push({ mesh: obj, full: mat, light })
    }
    const pos = full.attributes.position
    const box = new T.Box3(),
      point = new T.Vector3(),
      span = new T.Vector3()
    const index: number[] = []
    full.computeBoundingSphere()
    const architecture = full.boundingSphere!.radius > 15
    let offset = 0
    for (const count of sizes) {
      box.makeEmpty()
      for (let i = 0; i < count; i++) box.expandByPoint(point.fromBufferAttribute(pos, offset + i))
      box.getSize(span)
      const far = box.getCenter(point).length() > 34
      const centerZ = point.z
      const limit = far ? 3.9 : mat.userData.sunBaked && centerZ < -23 ? 0.41 : architecture ? 1.02 : 0.57
      if (span.length() > limit && (!far || span.x * span.y + span.y * span.z + span.x * span.z > 4.1)) {
        for (let i = 0; i < count; i++) index.push(offset + i)
      }
      offset += count
    }
    if (index.length > pos.count * 0.96) return
    const light = new T.BufferGeometry()
    for (const key in full.attributes) light.setAttribute(key, full.attributes[key])
    light.setIndex(index)
    light.boundingSphere = full.boundingSphere
    levels.push({ mesh: obj, full, light })
  })
  let previous: boolean | undefined
  return (low: boolean, dispose = false) => {
    if (!dispose && previous === low) return
    previous = low
    for (const { mesh, count } of debris) mesh.count = low ? Math.round(count * 0.36) : count
    // Relief maps sampled at grazing angles are particularly expensive
    // on a fill-limited GPU. Keep mip filtering and reduce anisotropy.
    for (const texture of textures) {
      const taps = low ? 1 : 4
      if (!dispose && texture.anisotropy !== taps) {
        texture.anisotropy = taps
        texture.needsUpdate = true
      }
    }
    for (const { mesh, full, light } of surfaces) {
      if (dispose) light.dispose()
      mesh.material = low ? light : full
    }
    if (dispose) for (const { light } of levels) light.dispose()
    for (const level of levels) level.mesh.geometry = low ? level.light : level.full
  }
}
