import * as T from 'three'

// Owned resources are released even if an adaptive mesh changed geometry
// during the sortie. Cache entries are shared by the three battlefronts.
export function release(...scenes: T.Scene[]) {
  const disposed = new Set<object>()
  function free(item?: T.BufferGeometry | T.Material | T.Texture | null) {
    if (!item || disposed.has(item) || item.userData.cached) return
    disposed.add(item)
    if (item instanceof T.Material) {
      for (const v of Object.values(item)) if (v instanceof T.Texture) free(v)
      if (item instanceof T.ShaderMaterial)
        for (const u of Object.values(item.uniforms)) if (u.value instanceof T.Texture) free(u.value)
    }
    item.dispose()
  }
  for (const scene of scenes) {
    free(scene.environment)
    if (scene.background instanceof T.Texture) free(scene.background)
    scene.traverse((o) => {
      if (o instanceof T.DirectionalLight || o instanceof T.SpotLight || o instanceof T.PointLight)
        o.shadow.dispose()
      if (o instanceof T.InstancedMesh) o.dispose()
      if (o instanceof T.Mesh || o instanceof T.Points || o instanceof T.Line) free(o.geometry)
      if ('material' in o) {
        const m = o.material as T.Material | T.Material[]
        if (Array.isArray(m)) m.forEach(free)
        else free(m)
      }
    })
    scene.clear()
  }
}
