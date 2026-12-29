"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="nocfi-gate" role="alert">
      <h1>Something went wrong</h1>
      <p>Your records on this device are safe. Please try again.</p>
      <button type="button" className="nocfi-button primary md" onClick={reset}>Try again</button>
    </main>
  );
}
