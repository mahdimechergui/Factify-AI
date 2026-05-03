import { ArrowRight, Shield, Zap, Eye, ShieldCheck, Brain } from 'lucide-react';
import { Link } from 'react-router';

export function Home() {
  return (
    <div className="min-h-[calc(100vh-64px)]">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-gray-50 to-white dark:from-[#0B1120] dark:to-[#0F1629] py-20 md:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-4xl mx-auto">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-[#1E3A8A]/10 dark:bg-[#06B6D4]/10 text-[#1E3A8A] dark:text-[#06B6D4] px-4 py-2 rounded-full mb-8 border border-[#1E3A8A]/20 dark:border-[#06B6D4]/20">
              <Shield className="w-4 h-4" />
              <span className="text-sm font-medium">AI-Powered Verification</span>
            </div>

            {/* Headline */}
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 dark:text-white mb-6 leading-tight">
              Verify Content.
              <br />
              <span className="text-[#1E3A8A] dark:text-[#06B6D4]">
                Detect Deepfakes.
              </span>
              <br />
              Protect Truth.
            </h1>

            {/* Subtitle */}
            <p className="text-xl text-gray-600 dark:text-gray-400 mb-10 max-w-2xl mx-auto">
              Upload any file and receive instant AI-powered credibility analysis.
              Detect misinformation and manipulated media in seconds.
            </p>

            {/* CTA Button */}
            <Link
              to="/analyze"
              className="inline-flex items-center gap-2 bg-[#1E3A8A] hover:bg-[#1E3A8A]/90 dark:bg-[#06B6D4] dark:hover:bg-[#06B6D4]/90 text-white px-8 py-4 rounded-xl font-semibold shadow-lg transition-all"
            >
              Start Analyzing
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white dark:bg-[#0B1120]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
              Why Factify AI?
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400">
              Advanced AI detection in one simple platform
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard
              icon={<Shield className="w-7 h-7" />}
              title="Universal Detection"
              description="Analyze text, images, audio, and video files with a single upload."
            />
            <FeatureCard
              icon={<Zap className="w-7 h-7" />}
              title="Instant Analysis"
              description="Get credibility scores and detailed reports in seconds."
            />
            <FeatureCard
              icon={<Eye className="w-7 h-7" />}
              title="Transparent AI"
              description="Understand why content is flagged with clear explanations."
            />
          </div>
        </div>
      </section>

      {/* About Section */}
      <div className="min-h-[calc(100vh-64px)] bg-gray-50 dark:bg-[#0B1120] py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="text-center mb-16">
            <div className="inline-flex items-center justify-center mb-6">
              <ShieldCheck className="w-16 h-16 text-[#1E3A8A] dark:text-[#06B6D4]" strokeWidth={2} />
            </div>
            <h1 className="text-5xl font-bold text-gray-900 dark:text-white mb-4">
              About Factify AI
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
              Protecting truth in the digital age through advanced AI verification
            </p>
          </div>

          {/* Mission Section */}
          <div className="bg-white dark:bg-[#0F1629] rounded-2xl shadow-lg p-8 md:p-12 mb-8 border border-gray-200 dark:border-gray-800">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
              Our Mission
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
              In today's digital landscape, misinformation spreads faster than ever before.
              Factify AI was created to give everyone access to powerful AI-driven tools that can
              detect deepfakes, analyze bias, and verify content authenticity.
            </p>
            <p className="text-lg text-gray-600 dark:text-gray-400 leading-relaxed">
              Our mission is to make content verification accessible, transparent, and reliable
              for individuals, journalists, educators, and organizations worldwide.
            </p>
          </div>

          {/* How It Works */}
          <div className="bg-white dark:bg-[#0F1629] rounded-2xl shadow-lg p-8 md:p-12 mb-8 border border-gray-200 dark:border-gray-800">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
              How Our AI Works
            </h2>

            <div className="space-y-6">
              <ProcessStep
                icon={<Brain className="w-6 h-6" />}
                title="Multi-Modal Analysis"
                description="Our AI automatically detects your content type (text, image, audio, or video) and applies specialized analysis algorithms tailored to each format."
              />
              <ProcessStep
                icon={<Eye className="w-6 h-6" />}
                title="Deep Learning Detection"
                description="We use state-of-the-art deep learning models trained on millions of verified and manipulated samples to identify patterns invisible to the human eye."
              />
              <ProcessStep
                icon={<ShieldCheck className="w-6 h-6" />}
                title="Credibility Scoring"
                description="Each piece of content receives a comprehensive credibility score based on multiple factors including authenticity markers, bias indicators, and manipulation signals."
              />
            </div>
          </div>

          {/* Transparency Statement */}
          <div className="bg-gradient-to-br from-[#1E3A8A]/5 to-[#06B6D4]/5 dark:from-[#1E3A8A]/10 dark:to-[#06B6D4]/10 rounded-2xl border border-[#1E3A8A]/20 dark:border-[#06B6D4]/20 p-8 md:p-12">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
              Transparency & Limitations
            </h2>

            <div className="space-y-4 text-gray-700 dark:text-gray-300">
              <p className="leading-relaxed">
                <strong>We believe in transparency:</strong> No AI system is perfect. Our models are continuously
                improving, but they can make mistakes. Always use our analysis as one tool in your verification process,
                not the only tool.
              </p>
              <p className="leading-relaxed">
                <strong>Your Privacy Matters:</strong> We analyze content without storing personal information.
                Files are processed securely and deleted after analysis.
              </p>
              <p className="leading-relaxed">
                <strong>Ethical AI:</strong> Our models are trained on diverse, ethical data and are regularly tested to give fair and accurate results for all people and content types.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="bg-gray-50 dark:bg-[#0F1629] p-8 rounded-2xl border border-gray-200 dark:border-gray-800 hover:border-[#1E3A8A] dark:hover:border-[#06B6D4] transition-all">
      <div className="bg-[#1E3A8A]/10 dark:bg-[#06B6D4]/10 text-[#1E3A8A] dark:text-[#06B6D4] w-14 h-14 rounded-xl flex items-center justify-center mb-6">
        {icon}
      </div>
      <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">
        {title}
      </h3>
      <p className="text-gray-600 dark:text-gray-400">{description}</p>
    </div>
  );
}

// Add the missing ProcessStep component
function ProcessStep({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex gap-4">
      <div className="flex-shrink-0">
        <div className="bg-[#1E3A8A]/10 dark:bg-[#06B6D4]/10 text-[#1E3A8A] dark:text-[#06B6D4] w-12 h-12 rounded-lg flex items-center justify-center">
          {icon}
        </div>
      </div>
      <div>
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{title}</h3>
        <p className="text-gray-600 dark:text-gray-400">{description}</p>
      </div>
    </div>
  );
}