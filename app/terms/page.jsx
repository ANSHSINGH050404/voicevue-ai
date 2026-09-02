import Link from "next/link";

export const metadata = {
  title: "Terms of Service | VoiceVue AI",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black text-white px-4 py-16">
      <div className="max-w-2xl mx-auto space-y-4">
        <h1 className="text-3xl font-bold">Terms of Service</h1>
        <p className="text-gray-400">
          Full terms are coming soon. By using VoiceVue AI you agree to use the
          practice interviews respectfully and not to misuse generated content.
        </p>
        <Link href="/auth" className="text-purple-300 hover:text-purple-200">
          ← Back to sign in
        </Link>
      </div>
    </div>
  );
}
