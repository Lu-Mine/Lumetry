/**
 * Session-scoped hierarchical navigation back-stack tracker extracted from Synconym.
 * Prevents sibling loops and stale detail-page backtracks when returning up a level.
 */

export interface NavHistoryEntry<TScreen extends string = string> {
  id: number;
  pos: number;
  screen: TScreen;
  backStack: number[];
}

export interface NavHistoryStamp<TState extends Record<string, unknown> = Record<string, unknown>> {
  __navSession: string;
  __navId: number;
}

export interface NavHistorySyncResult<TScreen extends string = string> {
  known: boolean;
  entry: NavHistoryEntry<TScreen>;
}

export interface NavHistoryConfig<TScreen extends string = string> {
  /** Initial screen mounted in this session (defaults to rootScreen / "home"). */
  initialScreen?: TScreen;
  /** Root fallback screen used for reset / advanceGuard (defaults to "home"). */
  rootScreen?: TScreen;
  /**
   * Parent -> child screens collapsed when navigating back to the parent screen
   * (e.g. `{ profile: ["match-detail"] }` skips intermediate detail entries).
   */
  collapseChildren?: Partial<Record<TScreen, readonly TScreen[]>>;
  /**
   * Screens that preserve earlier ancestors instead of collapsing them
   * (e.g. `["match-detail"]` deduplicates consecutive detail views only).
   */
  preserveAncestors?: readonly TScreen[];
  /** Optional explicit session identifier (useful in deterministic tests). */
  sessionId?: string;
}

export interface NavHistory<TScreen extends string = string> {
  init: (screen?: TScreen) => NavHistoryEntry<TScreen>;
  reset: (screen?: TScreen, posOffset?: number) => NavHistoryEntry<TScreen>;
  advanceGuard: (screen?: TScreen) => NavHistoryEntry<TScreen>;
  push: (nextScreen: TScreen) => NavHistoryEntry<TScreen>;
  syncPop: (
    historyState: Record<string, unknown> | null | undefined,
    screen: TScreen,
  ) => NavHistorySyncResult<TScreen>;
  backDelta: () => number;
  current: () => NavHistoryEntry<TScreen> | null;
  stamp: <TState extends Record<string, unknown>>(
    state?: TState | null,
  ) => TState & NavHistoryStamp;
  readonly session: string;
}

/**
 * Create a session-scoped navigation history tracker.
 * Accepts either a config object or an initial screen string for convenience.
 */
export function createNavHistory<TScreen extends string = string>(
  configOrInitial: TScreen | NavHistoryConfig<TScreen> = {},
): NavHistory<TScreen> {
  const config: NavHistoryConfig<TScreen> =
    typeof configOrInitial === "string"
      ? { initialScreen: configOrInitial }
      : configOrInitial;

  const rootScreen = (config.rootScreen ?? "home") as TScreen;
  const initialScreen = (config.initialScreen ?? rootScreen) as TScreen;
  const collapseChildren: Partial<Record<TScreen, readonly TScreen[]>> =
    config.collapseChildren ?? {};
  const preserveSet = new Set<TScreen>(config.preserveAncestors ?? []);
  const session = config.sessionId ?? Math.random().toString(36).slice(2);

  let nextId = 1;
  let currentId = 0;
  const entries = new Map<number, NavHistoryEntry<TScreen>>();

  function createEntry(
    pos: number,
    screen: TScreen,
    backStack: number[] = [],
  ): NavHistoryEntry<TScreen> {
    const id = nextId++;
    const entry: NavHistoryEntry<TScreen> = { id, pos, screen, backStack };
    entries.set(id, entry);
    return entry;
  }

  function pruneForward(fromPos: number): void {
    for (const [id, entry] of entries) {
      if (entry.pos >= fromPos) entries.delete(id);
    }
  }

  function nextBackStackFor(
    curr: NavHistoryEntry<TScreen> | undefined,
    nextScreen: TScreen,
  ): number[] {
    if (!curr) return [];
    const stack = curr.backStack;

    if (preserveSet.has(nextScreen)) {
      if (curr.screen === nextScreen) return [...stack];
      return [...stack, curr.id];
    }

    const children = collapseChildren[nextScreen] ?? [];
    const family = new Set<TScreen>([nextScreen, ...children]);

    const idx = stack.findIndex((id) => {
      const entryScreen = entries.get(id)?.screen;
      return entryScreen !== undefined && family.has(entryScreen);
    });

    if (idx >= 0) return stack.slice(0, idx);
    if (family.has(curr.screen)) return [...stack];
    return [...stack, curr.id];
  }

  function stamp<TState extends Record<string, unknown>>(
    state?: TState | null,
  ): TState & NavHistoryStamp {
    const base = (state && typeof state === "object" ? state : {}) as TState;
    return { ...base, __navSession: session, __navId: currentId };
  }

  function init(screen: TScreen = initialScreen): NavHistoryEntry<TScreen> {
    entries.clear();
    const entry = createEntry(0, screen, []);
    currentId = entry.id;
    return entry;
  }

  function reset(
    screen: TScreen = rootScreen,
    posOffset = 0,
  ): NavHistoryEntry<TScreen> {
    const curr = entries.get(currentId);
    const pos = (curr ? curr.pos : 0) + posOffset;
    pruneForward(pos);
    const entry = createEntry(pos, screen, []);
    currentId = entry.id;
    return entry;
  }

  function advanceGuard(screen: TScreen = rootScreen): NavHistoryEntry<TScreen> {
    const curr = entries.get(currentId);
    const pos = (curr ? curr.pos : 0) + 1;
    pruneForward(pos);
    const entry = createEntry(pos, screen, []);
    currentId = entry.id;
    return entry;
  }

  function push(nextScreen: TScreen): NavHistoryEntry<TScreen> {
    const curr = entries.get(currentId);
    const pos = (curr ? curr.pos : 0) + 1;
    const backStack = nextBackStackFor(curr, nextScreen);
    pruneForward(pos);
    const entry = createEntry(pos, nextScreen, backStack);
    currentId = entry.id;
    return entry;
  }

  function syncPop(
    historyState: Record<string, unknown> | null | undefined,
    screen: TScreen,
  ): NavHistorySyncResult<TScreen> {
    const id =
      historyState &&
      historyState.__navSession === session &&
      typeof historyState.__navId === "number"
        ? historyState.__navId
        : null;

    if (id !== null && entries.has(id)) {
      currentId = id;
      return { known: true, entry: entries.get(id)! };
    }

    const curr = entries.get(currentId);
    const pos = curr ? curr.pos : 0;
    const entry = createEntry(pos, screen, []);
    currentId = entry.id;
    return { known: false, entry };
  }

  function backDelta(): number {
    const curr = entries.get(currentId);
    if (!curr || !curr.backStack.length) return 0;
    for (let i = curr.backStack.length - 1; i >= 0; i--) {
      const targetId = curr.backStack[i];
      if (targetId === undefined) continue;
      const target = entries.get(targetId);
      if (target && target.pos < curr.pos) return target.pos - curr.pos;
    }
    return 0;
  }

  function current(): NavHistoryEntry<TScreen> | null {
    return entries.get(currentId) ?? null;
  }

  init(initialScreen);

  return {
    init,
    reset,
    advanceGuard,
    push,
    syncPop,
    backDelta,
    current,
    stamp,
    session,
  };
}
