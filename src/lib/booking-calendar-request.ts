/** One automatic retry per chunk, belonging to the caller's single calendar-load attempt. */
export async function fetchBookingCalendar(url: string, signal: AbortSignal): Promise<Response> {
  for (let attempt = 0; ; attempt++) {
    signal.throwIfAborted();
    try {
      const response = await fetch(url, { signal, cache: "no-store" });
      if (attempt || (response.status !== 429 && response.status < 500)) return response;
    } catch (error) {
      if (signal.aborted || attempt) throw error;
    }
    await new Promise<void>((resolve, reject) => {
      const abort = () => { clearTimeout(timer); reject(signal.reason); };
      const timer = setTimeout(() => { signal.removeEventListener("abort", abort); resolve(); }, 800);
      signal.addEventListener("abort", abort, { once: true });
      if (signal.aborted) abort();
    });
  }
}
