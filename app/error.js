"use client";

import { useEffect } from "react";

export default function Error({ error, reset }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black text-white flex items-center justify-center px-4">
      <div className="max-w-md text-center">
        <h1 className="text-3xl font-bold mb-3">Something went wrong</h1>
        <p className="text-gray-400 mb-8">
          An unexpected error occurred. You can try again or head back home.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            type="button"
            onClick={() => reset()}
            className="px-6 py-3 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 font-medium"
          >
            Try again
          </button>
          <a
            href="/"
            className="px-6 py-3 rounded-full border border-white/20 hover:bg-white/5 font-medium"
          >
            Home
          </a>
        </div>
      </div>
    </div>
  );
}
