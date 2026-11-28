/**
 * Site-level photography for the entrance and the "בערב עצמו" section.
 * Story-level assets (guest portrait, dish photos) live on each story in the admin.
 *
 * TEMPORARY: door, room, wall and space are cut from the door storyboard (a render,
 * not a photo of the venue). Replace each with an approved photo of the same crop
 * and keep the file names, or point these paths elsewhere. `human` is empty until
 * an approved "human moment" photo exists; its slot is hidden while empty.
 */
export const scene = {
  leaf: "/scene/door-leaf.webp", // the closed leaf only, no jamb (aspect ≈ 0.47)
  room: "/scene/room.webp", // the room seen through the doorway (aspect ≈ 0.44)
  wall: "/scene/wall.webp",
  space: "/scene/space.webp", // the space as it will look on the night
  spaceAlt: "החלל מבעד לדלת: שולחנות ערוכים באור נרות",
  human: null as string | null, // e.g. a hand passing a plate
  humanAlt: "",
};
