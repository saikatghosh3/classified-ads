const CHANNEL = "classifiedads:live";
const VERSION_KEY = "__caLiveVersion";
const SUBSCRIBERS_KEY = "__caLiveSubscribers";

function getVersion() {
  if (typeof globalThis[VERSION_KEY] !== "number") {
    globalThis[VERSION_KEY] = 0;
  }
  return globalThis[VERSION_KEY];
}

function getSubscribers() {
  if (!(globalThis[SUBSCRIBERS_KEY] instanceof Set)) {
    globalThis[SUBSCRIBERS_KEY] = new Set();
  }
  return globalThis[SUBSCRIBERS_KEY];
}

export function getLiveVersion() {
  return getVersion();
}

export function publishLiveUpdate(reason = "update") {
  globalThis[VERSION_KEY] = getVersion() + 1;
  const payload = JSON.stringify({
    version: globalThis[VERSION_KEY],
    reason,
    at: Date.now()
  });

  for (const send of getSubscribers()) {
    try {
      send(payload);
    } catch {
      getSubscribers().delete(send);
    }
  }

  return globalThis[VERSION_KEY];
}

export function subscribeLiveUpdates(send) {
  const subscribers = getSubscribers();
  subscribers.add(send);
  return () => {
    subscribers.delete(send);
  };
}
