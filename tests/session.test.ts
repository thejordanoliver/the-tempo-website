import { deferred } from "./helpers/hookHarness.ts";
import assert from "node:assert/strict";
import { test } from "node:test";

import { createSessionStore } from "../src/services/session.ts";
function storage() {
  const values = new Map<string, string>();
  return {
    getItem: (k: string) => values.get(k) || null,
    setItem: (k: string, v: string) => values.set(k, v),
    removeItem: (k: string) => values.delete(k),
  };
}
const sample = {
  accessToken: "old-access",
  refreshToken: "old-refresh",
  user: { id: 1, username: "fan" },
};
function response(status: number, data: unknown = {}) {
  return {
    status,
    ok: status >= 200 && status < 300,
    json: async () => data,
    clone() {
      return this;
    },
  };
}
test("session restores across Support, reload and sign-out", () => {
  const db = storage(),
    one = createSessionStore({ storage: db });
  one.set(sample);
  const two = createSessionStore({ storage: db });
  assert.equal(two.getSnapshot()?.user.username, "fan");
  two.clear();
  assert.equal(createSessionStore({ storage: db }).getSnapshot(), null);
});
test("concurrent expired requests share a refresh and persist rotated tokens", async () => {
  let refreshes = 0;
  const db = storage(),
    store = createSessionStore({
      storage: db,
      fetcher: async (url, options) => {
        if (url.endsWith("/api/refresh")) {
          refreshes++;
          await new Promise((r) => setImmediate(r));
          return response(200, {
            accessToken: "new",
            refreshToken: "new-refresh",
          });
        }
        return options.headers.Authorization === "Bearer new"
          ? response(200, { ok: true })
          : response(401);
      },
    });
  store.set(sample);
  await Promise.all([
    store.request("/api/users/me"),
    store.request("/api/feed/for-you"),
  ]);
  assert.equal(refreshes, 1);
  assert.equal(
    createSessionStore({ storage: db }).getSnapshot()?.refreshToken,
    "new-refresh",
  );
});
test("backend expired-token 403 refreshes instead of signing out", async () => {
  let refreshed = false;
  const store = createSessionStore({
    fetcher: async (url) => {
      if (url.endsWith("/api/refresh")) {
        refreshed = true;
        return response(200, {
          accessToken: "new",
          refreshToken: "new-refresh",
        });
      }
      return refreshed
        ? response(200, { id: 1 })
        : response(403, { code: "ACCESS_TOKEN_INVALID" });
    },
  });
  store.set(sample);
  assert.equal((await store.request<{ id: number }>("/api/users/me")).id, 1);
  assert.equal(store.getSnapshot()?.accessToken, "new");
});
test("failed refresh clears the saved session", async () => {
  const db = storage(),
    store = createSessionStore({
      storage: db,
      fetcher: async () => response(401),
    });
  store.set(sample);
  await assert.rejects(store.request("/api/users/me"));
  assert.equal(createSessionStore({ storage: db }).getSnapshot(), null);
});
test("sign-out during refresh cannot resurrect credentials", async () => {
  const ready = deferred<void>();
  const release = deferred<void>();
  const db = storage(),
    store = createSessionStore({
      storage: db,
      fetcher: async (url) => {
        if (url.endsWith("/api/refresh")) {
          ready.resolve();
          await release.promise;
          return response(200, { accessToken: "new", refreshToken: "new" });
        }
        return response(401);
      },
    });
  store.set(sample);
  const request = store.request("/api/users/me");
  await ready.promise;
  store.clear();
  release.resolve();
  await assert.rejects(request);
  assert.equal(createSessionStore({ storage: db }).getSnapshot(), null);
});
test("sign-in stores tokens but never the password; logout clears local state on network failure", async () => {
  const db = storage(),
    store = createSessionStore({
      storage: db,
      fetcher: async (url) => {
        if (url.endsWith("/api/login")) return response(200, sample);
        throw new Error("Offline");
      },
    });
  await store.login("fan", "private-password");
  const saved = db.getItem("tempo.web.session.v1");
  assert(saved);
  assert(!saved.includes("private-password"));
  assert.equal(await store.logout(), false);
  assert.equal(store.getSnapshot(), null);
});

test("remember me restores a session after the tab closes and sign-out clears it", async () => {
  const persistent = storage();
  const store = createSessionStore({
    storage: storage(),
    persistentStorage: persistent,
    fetcher: async () => response(200, sample),
  });
  await store.login("fan", "secret", true);
  const reopened = createSessionStore({
    storage: storage(),
    persistentStorage: persistent,
  });
  assert.equal(reopened.getSnapshot()?.user.id, 1);
  reopened.clear();
  store.syncPersistent();
  assert.equal(store.getSnapshot(), null);
  assert.equal(
    createSessionStore({
      storage: storage(),
      persistentStorage: persistent,
    }).getSnapshot(),
    null,
  );
  assert(
    !JSON.stringify(persistent.getItem("tempo.web.session.v1")).includes(
      "secret",
    ),
  );
});
test("unchecked remember me removes previous persistence and stays tab-only", async () => {
  const tab = storage(),
    persistent = storage();
  const store = createSessionStore({
    storage: tab,
    persistentStorage: persistent,
    fetcher: async () => response(200, sample),
  });
  await store.login("fan", "secret", true);
  await store.login("fan", "secret", false);
  assert.equal(
    createSessionStore({
      storage: tab,
      persistentStorage: persistent,
    }).getSnapshot()?.user.id,
    1,
  );
  assert.equal(
    createSessionStore({
      storage: storage(),
      persistentStorage: persistent,
    }).getSnapshot(),
    null,
  );
});

test("remembered session refreshes expired access on a later visit and persists rotation", async () => {
  const persistent = storage();
  const first = createSessionStore({
    storage: storage(),
    persistentStorage: persistent,
    fetcher: async () => response(200, sample),
  });
  await first.login("fan", "secret", true);
  const reopened = createSessionStore({
    storage: storage(),
    persistentStorage: persistent,
    fetcher: async (url, options) => {
      if (url.endsWith("/api/refresh"))
        return response(200, {
          accessToken: "rotated-access",
          refreshToken: "rotated-refresh",
        });
      return options.headers.Authorization === "Bearer rotated-access"
        ? response(200, { id: 1 })
        : response(401);
    },
  });
  assert.equal((await reopened.request<{ id: number }>("/api/users/me")).id, 1);
  const later = createSessionStore({
    storage: storage(),
    persistentStorage: persistent,
  });
  assert.equal(later.getSnapshot()?.accessToken, "rotated-access");
  assert.equal(later.getSnapshot()?.refreshToken, "rotated-refresh");
});
