import Link from "next/link";

export const metadata = {
  title: "Privacy Policy | VoiceVue AI",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black text-white px-4 py-16">
      <div className="max-w-2xl mx-auto space-y-4">
        <h1 className="text-3xl font-bold">Privacy Policy</h1>
        <p className="text-gray-400">
          A full privacy policy is coming soon. We store account details you
          provide and interview practice data needed to generate scorecards. We
          do not sell your personal information.
        </p>
        <Link href="/auth" className="text-purple-300 hover:text-purple-200">
          ← Back to sign in
        </Link>
      </div>
    </div>
  );
}
