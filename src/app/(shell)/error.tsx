"use client";

import { useEffect } from "react";

export default function ShellError({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  useEffect(() => {
    console.error("Authenticated shell error", error, { digest: error.digest });
  }, [error]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center p-6">
      <div className="max-w-md rounded-xl border border-border bg-white p-8 text-center shadow-sm">
        <h2 className="text-lg font-semibold text-gp-fg-1">Something went wrong</h2>
        <p className="mt-2 text-[13px] text-gp-fg-3">
          We couldn&apos;t load this page. Try again to continue.
        </p>
        <button
          type="button"
          onClick={() => unstable_retry()}
          className="mt-5 inline-flex h-9 items-center rounded-md bg-gp-primary px-4 text-[13px] font-semibold text-white shadow-sm hover:bg-[#015FD9]"
        >
          Try again
        </button>
      </div>
    </div>
  );
}
