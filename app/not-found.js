import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black text-white flex items-center justify-center px-4">
      <div className="max-w-md text-center">
        <p className="text-sm uppercase tracking-widest text-purple-300 mb-2">
          404
        </p>
        <h1 className="text-3xl font-bold mb-3">Page not found</h1>
        <p className="text-gray-400 mb-8">
          That link doesn’t exist or the interview may have expired.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/"
            className="px-6 py-3 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 font-medium"
          >
            Home
          </Link>
          <Link
            href="/library"
            className="px-6 py-3 rounded-full border border-white/20 hover:bg-white/5 font-medium"
          >
            Practice library
          </Link>
        </div>
      </div>
    </div>
  );
}
