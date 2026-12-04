import { getLiveVersion, subscribeLiveUpdates } from "@/lib/live";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function encodeEvent(payload) {
  return `data: ${payload}\n\n`;
}

export async function GET(request) {
  let cleanup = () => {};
  let heartbeat;

  const stream = new ReadableStream({
    start(controller) {
      const encoder = new TextEncoder();
      const send = (payload) => {
        controller.enqueue(encoder.encode(encodeEvent(payload)));
      };

      send(
        JSON.stringify({
          version: getLiveVersion(),
          reason: "connected",
          at: Date.now()
        })
      );

      const unsubscribe = subscribeLiveUpdates(send);
      heartbeat = setInterval(() => {
        try {
          controller.enqueue(encoder.encode(": ping\n\n"));
        } catch {
          // closed
        }
      }, 25000);

      cleanup = () => {
        clearInterval(heartbeat);
        unsubscribe();
        try {
          controller.close();
        } catch {
          // already closed
        }
      };

      request.signal.addEventListener("abort", cleanup, { once: true });
    },
    cancel() {
      cleanup();
    }
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no"
    }
  });
}
