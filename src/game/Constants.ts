export const CONSTANTS = {
  CANVAS_WIDTH: 800,
  CANVAS_HEIGHT: 600,
  BASE_SCROLL_SPEED: 250,
  PLAYER_MAX_SPEED: 250,
  PLAYER_VERTICAL_SPEED: 245,
  PLAYER_LATERAL_SPEED: 245,
  PLAYER_LATERAL_FRICTION: 0.80,
  LIVES_MAX: 10,
  ORB_LIVES_RESTORE: 1,
  COLLISION_ENERGY_PENALTY: 1, // Now represents 1 life
  LANE_WIDTH: 160, // 2 lanes of 160px = 320px total road width
  AMMO_MAX: 5,
  CAULDRON_AMMO_RESTORE: 2,
  SHOOT_COOLDOWN: 0.25,
  BOSS_SPAWN_SCORE: 5000,
  ULTIMATE_MAX: 100,
  ULTIMATE_DURATION: 5,
  CAULDRON_ULTIMATE_GAIN: 25,
};

export function getRoadOffset(y: number, distance: number, intensity: number = 1.0) {
  // worldY increases as we go up the screen (smaller y) and as distance increases.
  const worldY = distance + (CONSTANTS.CANVAS_HEIGHT - y);
  // Pronounced curves, scaled by intensity
  return (Math.sin(worldY * 0.0015) * 120 + Math.sin(worldY * 0.0008) * 80) * intensity;
}

export function getRoadWidth(y: number, distance: number) {
  const worldY = distance + (CONSTANTS.CANVAS_HEIGHT - y);
  // Vary width between 280 and 360 (LANE_WIDTH * 2 is 320)
  return CONSTANTS.LANE_WIDTH * 2 + Math.sin(worldY * 0.001) * 40;
}
