import type {
  SportsEnvelope,
  SportsSubscription,
} from "../../src/services/liveSportsSocket.ts";
import vm from "node:vm";

import { build } from "esbuild";

export const flush = () =>
  new Promise<void>((resolve) => setTimeout(resolve, 0));
export function deferred<T = unknown>() {
  return Promise.withResolvers<T>();
}

type Effect = () => void | (() => void);
interface Slot {
  current?: unknown;
  value?: unknown;
  deps?: readonly unknown[];
  cleanup?: void | (() => void);
}
interface MockRequest {
  path: string;
  options?: {
    method?: string;
    headers?: Record<string, string>;
    signal?: AbortSignal;
    cache?: RequestCache;
    body?: string;
  };
  resolve: (value: unknown) => void;
  reject: (reason: unknown) => void;
}
interface MockSubscription extends SportsSubscription {
  onUpdate: (data: unknown, envelope?: Partial<SportsEnvelope>) => void;
  active: boolean;
}

export async function hookHarness<T>(file: string) {
  const slots: Slot[] = [],
    effects: (() => void)[] = [],
    requests: MockRequest[] = [],
    subscriptions: MockSubscription[] = [];
  let index = 0,
    hook: (...args: unknown[]) => T,
    args: unknown[],
    state: T,
    stopped = false,
    queued = false;
  const same = (a: readonly unknown[] | undefined, b: readonly unknown[]) =>
    a?.length === b.length && a.every((value, i) => Object.is(value, b[i]));
  const schedule = () => {
    if (queued || stopped) return;
    queued = true;
    queueMicrotask(() => {
      queued = false;
      if (!stopped) render();
    });
  };
  const react = {
    useSyncExternalStore(
      subscribe: (listener: () => void) => () => void,
      snapshot: () => unknown,
    ) {
      const [value, setValue] = react.useState(snapshot);
      react.useEffect(
        () => subscribe(() => setValue(snapshot())),
        [subscribe, snapshot],
      );
      return value;
    },
    useRef(value: unknown) {
      const i = index++;
      return (slots[i] ??= { current: value });
    },
    useState(initial: unknown): [unknown, (value: unknown) => void] {
      const i = index++;
      slots[i] ??= {
        value: typeof initial === "function" ? initial() : initial,
      };
      return [
        slots[i].value,
        (value) => {
          const next =
            typeof value === "function" ? value(slots[i].value) : value;
          if (!Object.is(next, slots[i].value)) {
            slots[i].value = next;
            schedule();
          }
        },
      ];
    },
    useEffect(callback: Effect, deps: readonly unknown[]) {
      const i = index++;
      if (same(slots[i]?.deps, deps)) return;
      const previous = slots[i];
      slots[i] = { deps, cleanup: previous?.cleanup };
      effects.push(() => {
        previous?.cleanup?.();
        slots[i].cleanup = callback();
      });
    },
  };
  const cached = new Map<string, { data: unknown; fresh: boolean }>(),
    sessionListeners = new Set<() => void>();
  let scope = 0;
  const session = {
    getCacheScope: () => scope,
    subscribe(listener: () => void) {
      sessionListeners.add(listener);
      return () => sessionListeners.delete(listener);
    },
    setScope(value: number) {
      scope = value;
      cached.clear();
      sessionListeners.forEach((listener) => listener());
    },
    peek: (path: string) => cached.get(path) || null,
    cacheResponse: (path: string, data: unknown) =>
      cached.set(path, { data, fresh: true }),
    getSnapshot: () => ({ user: { id: 1 } }),
    request(path: string, options?: MockRequest["options"]) {
      const pending = deferred();
      requests.push({ path, options, ...pending });
      return pending.promise;
    },
  };
  const live = {
    subscribe(options: Omit<MockSubscription, "active">) {
      const record = { ...options, active: true };
      subscriptions.push(record);
      return () => {
        record.active = false;
      };
    },
  };
  const bundled = await build({
    entryPoints: [file],
    bundle: true,
    write: false,
    platform: "node",
    format: "cjs",
    plugins: [
      {
        name: "hook-dependencies",
        setup(build) {
          build.onResolve({ filter: /^react$/ }, () => ({
            path: "react",
            namespace: "mock",
          }));
          build.onResolve({ filter: /services\/session\.ts$/ }, () => ({
            path: "session",
            namespace: "mock",
          }));
          build.onResolve(
            { filter: /services\/liveSportsSocket\.ts$/ },
            () => ({ path: "live", namespace: "mock" }),
          );
          build.onLoad({ filter: /.*/, namespace: "mock" }, ({ path }) => ({
            contents:
              path === "react"
                ? "module.exports = globalThis.react;"
                : path === "session"
                  ? "exports.sessionStore = globalThis.session;"
                  : "exports.sportsLiveClient = globalThis.live;",
          }));
        },
      },
    ],
  });
  const module: { exports: Record<string, (...args: unknown[]) => T> } = {
    exports: {},
  };
  vm.runInNewContext(bundled.outputFiles[0].text, {
    module,
    exports: module.exports,
    react,
    session,
    live,
    AbortController,
    AbortSignal,
    crypto,
    setTimeout,
    clearTimeout,
    URL,
    URLSearchParams,
    console,
  });
  function render() {
    index = 0;
    state = hook(...args);
    while (effects.length) effects.shift()?.();
  }
  return {
    requests,
    session,
    subscriptions,
    start(name: string, values: unknown[]) {
      hook = module.exports[name];
      args = values;
      render();
    },
    update(values = args) {
      args = values;
      render();
    },
    get state() {
      return state;
    },
    stop() {
      stopped = true;
      slots.forEach((slot) => slot?.cleanup?.());
    },
  };
}
