/**
 * Semantic scene-transition classifier extracted from Synconym.
 * Decouples navigation semantics from DOM rendering so reverse actions
 * automatically mirror forward motion and identical snapshots do not replay.
 */

export type MotionKind = "depth" | "lateral" | "phase";

export type MotionDirection = -1 | 1;

export interface MotionDecision {
  kind: MotionKind;
  direction: MotionDirection;
}

export interface MotionTarget<TScreen extends string = string> {
  screen: TScreen;
  detail: string;
  page: number;
  query: string;
}

export interface MotionTargetOptions {
  detail?: string;
  page?: number;
  query?: string;
}

export interface SceneMotionConfig<TScreen extends string = string> {
  /** Base screen at depth 0 (defaults to "home"). */
  rootScreen?: TScreen;
  /** Ordered peer screens at depth 1 (e.g. ["profile", "qa", "privacy"]). */
  secondaryScreens?: readonly TScreen[];
  /** Ordered sequential workflow phases (e.g. ["lobby", "countdown", ...]). */
  phases?: readonly TScreen[];
  /** Screens allowed to enter depth-2 detail view and lateral pagination. */
  detailScreens?: readonly TScreen[];
  /** Screen groups that share a surface and should not replay scene transitions. */
  sharedGroups?: readonly (readonly TScreen[])[];
}

export interface SceneMotion<TScreen extends string = string> {
  motionTarget: (
    screen: TScreen,
    options?: MotionTargetOptions,
  ) => MotionTarget<TScreen>;
  sceneMotion: (
    previous: MotionTarget<TScreen> | null | undefined,
    next: MotionTarget<TScreen>,
  ) => MotionDecision | null;
}

function toDirection(delta: number): MotionDirection {
  return delta < 0 ? -1 : 1;
}

/**
 * Create a pure scene-motion classifier configured for an app's route topology.
 */
export function createSceneMotion<TScreen extends string = string>(
  config: SceneMotionConfig<TScreen> = {},
): SceneMotion<TScreen> {
  const rootScreen = (config.rootScreen ?? "home") as TScreen;
  const secondaryScreens = config.secondaryScreens ?? [];
  const phases = config.phases ?? [];
  const detailScreenSet = config.detailScreens
    ? new Set<TScreen>(config.detailScreens)
    : null;
  const sharedGroups = config.sharedGroups ?? [];

  const secondarySet = new Set<TScreen>(secondaryScreens);

  const supportsDetail = (screen: TScreen): boolean => {
    if (screen === rootScreen) return false;
    return detailScreenSet ? detailScreenSet.has(screen) : true;
  };

  const depthOf = (target: MotionTarget<TScreen>): number => {
    if (target.screen === rootScreen) return 0;
    return target.detail ? 2 : 1;
  };

  const sharesSurface = (a: TScreen, b: TScreen): boolean =>
    sharedGroups.some((group) => group.includes(a) && group.includes(b));

  function motionTarget(
    screen: TScreen,
    { detail = "", page = 1, query = "" }: MotionTargetOptions = {},
  ): MotionTarget<TScreen> {
    return {
      screen,
      detail: supportsDetail(screen) ? detail : "",
      page,
      query,
    };
  }

  function sceneMotion(
    previous: MotionTarget<TScreen> | null | undefined,
    next: MotionTarget<TScreen>,
  ): MotionDecision | null {
    if (!previous) return null;

    const a = previous.screen;
    const b = next.screen;

    if (a === b) {
      if (previous.detail !== next.detail) {
        if (previous.detail && next.detail) {
          return {
            kind: "lateral",
            direction: next.detail > previous.detail ? 1 : -1,
          };
        }
        return { kind: "depth", direction: next.detail ? 1 : -1 };
      }
      if (
        supportsDetail(a) &&
        !next.detail &&
        previous.query === next.query &&
        previous.page !== next.page
      ) {
        return {
          kind: "lateral",
          direction: toDirection(next.page - previous.page),
        };
      }
      return null;
    }

    const bothSecondary = secondarySet.has(a) && secondarySet.has(b);
    const depthDelta = depthOf(next) - depthOf(previous);

    if (
      a === rootScreen ||
      b === rootScreen ||
      (bothSecondary && depthDelta !== 0)
    ) {
      return { kind: "depth", direction: toDirection(depthDelta || 1) };
    }

    if (bothSecondary) {
      return {
        kind: "lateral",
        direction: toDirection(
          secondaryScreens.indexOf(b) - secondaryScreens.indexOf(a),
        ),
      };
    }

    if (sharesSurface(a, b)) {
      return null;
    }

    const indexA = phases.indexOf(a);
    const indexB = phases.indexOf(b);
    if (indexA === -1 && indexB === -1) {
      return { kind: "phase", direction: b > a ? 1 : -1 };
    }
    const phaseDelta = indexB - indexA;
    return { kind: "phase", direction: toDirection(phaseDelta || 1) };
  }

  return { motionTarget, sceneMotion };
}
