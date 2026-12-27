// Millimetres, in the unloaded (knees straight) pose. Normalized to the
// 670 px Propstore span from crest (31) to the forward boot tread (701).
// The joints are behind the suit, so use the silhouette and the visible
// edges of armor as the primary constraints.
const height = 2080
const mm = (pixels: number) => Math.round((pixels * height) / 670)
const aboveSole = (y: number) => mm(701 - y)
const belt = aboveSole(367)
const visor = aboveSole(104)
const hip = aboveSole(413)
const knee = aboveSole(545)
const ankle = 150
export const costume = {
  height,
  visor,
  belt,
  hip,
  knee,
  ankle,
  body: belt - 80,
  thigh: hip - knee,
  shin: knee - ankle,
  helmet: mm(161 - 31),
  width: mm(88),
  collar: mm(134),
  chest: mm(149),
  // Paired actor and mannequin photographs bracket the pauldron span.
  shoulder: mm(194),
}
