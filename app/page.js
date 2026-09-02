"use client";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  Target,
  ArrowRight,
  Brain,
  Mic,
  Video,
  Share2,
  Zap,
} from "lucide-react";
import { listPracticeTemplates } from "@/lib/practice-templates";

export default function Home() {
  const router = useRouter();
  const freeMocks = listPracticeTemplates();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 100,
      },
    },
  };

  const features = [
    {
      icon: Mic,
      title: "Real voice mocks",
      description:
        "Practice out loud with an AI interviewer — not just text chatbots",
      gradient: "from-blue-500 to-cyan-500",
    },
    {
      icon: Target,
      title: "Instant scorecard",
      description:
        "Get scores for clarity, structure, confidence, and technical depth",
      gradient: "from-purple-500 to-pink-500",
    },
    {
      icon: Share2,
      title: "Shareable results",
      description:
        "Post your score on LinkedIn, WhatsApp, or X and challenge friends",
      gradient: "from-green-500 to-emerald-500",
    },
    {
      icon: Brain,
      title: "Role-specific questions",
      description:
        "Frontend, backend, PM and custom roles from your own job description",
      gradient: "from-orange-500 to-red-500",
    },
  ];

  const highlights = [
    { value: "Free", label: "Guest mocks" },
    { value: "10 min", label: "Quick rounds" },
    { value: "AI", label: "Score + tips" },
    { value: "1 click", label: "Share card" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black text-white overflow-hidden">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500/20 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
        <motion.div
          className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-500/20 rounded-full blur-3xl"
          animate={{
            scale: [1.2, 1, 1.2],
            opacity: [0.5, 0.3, 0.5],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      </div>

      <motion.header
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="relative z-10 border-b border-white/10 backdrop-blur-xl bg-black/20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <motion.button
              type="button"
              onClick={() => router.push("/")}
              className="flex items-center space-x-2"
              whileHover={{ scale: 1.05 }}
            >
              <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                <Sparkles className="w-6 h-6" />
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                VoiceVue AI
              </span>
            </motion.button>

            <div className="flex items-center space-x-3">
              <motion.button
                onClick={() => router.push("/library")}
                className="inline-flex px-3 sm:px-4 py-2 rounded-full border border-white/20 hover:border-white/40 text-sm font-medium"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Library
              </motion.button>
              <motion.button
                onClick={() => router.push("/auth")}
                className="px-6 py-2 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 font-medium shadow-lg shadow-purple-500/50"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Sign in
              </motion.button>
            </div>
          </div>
        </div>
      </motion.header>

      <motion.section
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20"
      >
        <div className="text-center space-y-8">
          <motion.div variants={itemVariants} className="inline-block">
            <span className="px-4 py-2 rounded-full bg-purple-500/20 border border-purple-500/30 text-purple-300 text-sm font-medium">
              No account needed · ~10 min voice mock
            </span>
          </motion.div>

          <motion.h1
            variants={itemVariants}
            className="text-5xl md:text-7xl font-bold leading-tight"
          >
            <span className="bg-gradient-to-r from-white via-purple-200 to-pink-200 bg-clip-text text-transparent">
              Practice like a real
            </span>
            <br />
            <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text text-transparent">
              interview call
            </span>
          </motion.h1>

          <motion.p
            variants={itemVariants}
            className="text-xl text-gray-300 max-w-2xl mx-auto"
          >
            Speak with an AI recruiter, get a scored feedback card, and share
            your result. Built for job seekers who want reps — not theory.
          </motion.p>

          <motion.div
            variants={itemVariants}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <motion.button
              onClick={() => router.push("/practice/sde-frontend")}
              className="group px-8 py-4 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 font-semibold text-lg shadow-2xl shadow-purple-500/50 flex items-center space-x-2"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Zap className="w-5 h-5" />
              <span>Start free Frontend mock</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </motion.button>

            <motion.button
              onClick={() => router.push("/library")}
              className="px-8 py-4 rounded-full border-2 border-white/20 hover:border-white/40 font-semibold text-lg backdrop-blur-sm"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Browse full library
            </motion.button>
          </motion.div>

          <motion.div
            variants={itemVariants}
            className="grid grid-cols-2 md:grid-cols-4 gap-8 pt-12"
          >
            {highlights.map((stat, index) => (
              <motion.div
                key={index}
                className="text-center"
                whileHover={{ scale: 1.05 }}
              >
                <div className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                  {stat.value}
                </div>
                <div className="text-gray-400 mt-1">{stat.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </motion.section>

      {/* Free mocks — viral entry */}
      <motion.section
        id="free-mocks"
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16"
      >
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
              Free practice mocks
            </span>
          </h2>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            Pick a role, enter your name, talk to the AI interviewer, and get a
            shareable scorecard — no signup.{" "}
            <button
              type="button"
              onClick={() => router.push("/library")}
              className="text-purple-300 hover:text-purple-200 underline underline-offset-2"
            >
              See all templates
            </button>
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {freeMocks.map((mock, index) => (
            <motion.button
              key={mock.slug}
              type="button"
              onClick={() => router.push(`/practice/${mock.slug}`)}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -8, scale: 1.02 }}
              className="text-left group relative p-6 rounded-2xl bg-gradient-to-br from-white/5 to-white/0 border border-white/10 backdrop-blur-sm hover:border-purple-400/40 transition-all duration-300"
            >
              <div className="flex items-center justify-between mb-4">
                <div
                  className={`w-12 h-12 rounded-xl bg-gradient-to-br ${mock.gradient} flex items-center justify-center`}
                >
                  <Video className="w-6 h-6 text-white" />
                </div>
                <span className="text-xs px-2 py-1 rounded-full bg-white/10 text-purple-200">
                  {mock.badge}
                </span>
              </div>
              <h3 className="text-xl font-semibold mb-1">{mock.title}</h3>
              <p className="text-gray-400 text-sm mb-4 line-clamp-2">
                {mock.jobDescription}
              </p>
              <div className="flex items-center justify-between text-sm text-gray-400">
                <span>{mock.duration} min · {mock.questionList.length} Qs</span>
                <span className="text-purple-300 font-medium group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
                  Start free <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </motion.button>
          ))}
        </div>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20"
      >
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
              Why VoiceVue AI?
            </span>
          </h2>
          <p className="text-xl text-gray-400">
            The loop that actually improves interviews: practice → score → share → retry
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -10, scale: 1.02 }}
              className="group relative p-6 rounded-2xl bg-gradient-to-br from-white/5 to-white/0 border border-white/10 backdrop-blur-sm hover:border-white/20 transition-all duration-300"
            >
              <div
                className={`w-14 h-14 rounded-xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}
              >
                <feature.icon className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
              <p className="text-gray-400">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </motion.section>

      <motion.section
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20"
      >
        <motion.div
          className="relative rounded-3xl bg-gradient-to-r from-purple-600 to-pink-600 p-12 overflow-hidden"
          whileHover={{ scale: 1.01 }}
          transition={{ duration: 0.3 }}
        >
          <div className="absolute inset-0 bg-black/20" />
          <div className="relative z-10 text-center">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Ready for your next interview?
            </h2>
            <p className="text-xl mb-8 text-purple-100">
              One free voice mock. One scorecard. Share it with your circle.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <motion.button
                onClick={() => router.push("/practice/sde-frontend")}
                className="px-8 py-4 rounded-full bg-white text-purple-600 hover:bg-gray-100 font-semibold text-lg shadow-2xl"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Try free mock now
              </motion.button>
              <motion.button
                onClick={() => router.push("/auth")}
                className="px-8 py-4 rounded-full border-2 border-white/40 hover:bg-white/10 font-semibold text-lg"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Create custom interviews
              </motion.button>
            </div>
          </div>
        </motion.div>
      </motion.section>

      <footer className="relative z-10 border-t border-white/10 backdrop-blur-xl bg-black/20 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-gray-400">
            <p>© 2026 VoiceVue AI. Practice out loud. Get better faster.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
