export {
  createSceneMotion,
  type MotionDecision,
  type MotionDirection,
  type MotionKind,
  type MotionTarget,
  type MotionTargetOptions,
  type SceneMotion,
  type SceneMotionConfig,
} from "./scene-motion.js";

export {
  createNavHistory,
  type NavHistory,
  type NavHistoryConfig,
  type NavHistoryEntry,
  type NavHistoryStamp,
  type NavHistorySyncResult,
} from "./nav-history.js";

export {
  REDUCED_MOTION_QUERY,
  applyMotionMode,
  createMotionPreferenceController,
  parseMotionAttribute,
  readMotionMode,
  readOsReducedMotion,
  resolveMotionPreference,
  type MotionMediaQueryLike,
  type MotionMode,
  type MotionPreferenceController,
  type MotionPreferenceControllerOptions,
  type MotionPreferenceSnapshot,
  type MotionRootElementLike,
  type MotionWindowLike,
} from "./motion-preference.js";
