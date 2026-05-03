import { useState, useRef } from 'react';
import { FileText, Image, Music, Video, Link2, Loader2, AlertTriangle, CheckCircle2, Shield, Upload, Globe, X } from 'lucide-react';
import api from '../services/api';

type AnalysisType = 'text' | 'image' | 'audio' | 'video' | 'url';
type RiskLevel = 'reliable' | 'suspicious' | 'high-risk';

interface AnalysisResult {
  success: boolean;
  type: AnalysisType;
  credibility_score: number;
  explanation: string;
  detected_manipulation: boolean;
  confidence: string;
  credibilityScore: number;
  riskLevel: RiskLevel;
  fakeProb: number;
  biasLevel: number;
  emotionalManipulation: number;
  deepfakeDetection: number | null;
  reasoning: string;
  transcription?: string;
}

const TABS: { type: AnalysisType; label: string; icon: React.ReactNode; accept?: string }[] = [
  { type: 'text', label: 'Text', icon: <FileText className="w-5 h-5" /> },
  { type: 'image', label: 'Image', icon: <Image className="w-5 h-5" />, accept: 'image/jpeg,image/png,image/gif,image/webp' },
  { type: 'audio', label: 'Audio', icon: <Music className="w-5 h-5" />, accept: 'audio/mpeg,audio/wav,audio/ogg,audio/mp4,audio/x-m4a' },
  { type: 'video', label: 'Video', icon: <Video className="w-5 h-5" />, accept: 'video/mp4,video/x-msvideo,video/quicktime,video/webm' },
  { type: 'url', label: 'URL', icon: <Globe className="w-5 h-5" /> },
];

export function Analyze() {
  const [activeTab, setActiveTab] = useState<AnalysisType>('text');
  const [textInput, setTextInput] = useState('');
  const [urlInput, setUrlInput] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    setResult(null);
    setError(null);

    try {
      let response;

      switch (activeTab) {
        case 'text':
          if (!textInput.trim()) {
            setError('Please enter text to analyze.');
            setIsAnalyzing(false);
            return;
          }
          response = await api.post('/ai/analyze-text', { text: textInput });
          break;

        case 'url':
          if (!urlInput.trim()) {
            setError('Please enter a URL to analyze.');
            setIsAnalyzing(false);
            return;
          }
          response = await api.post('/ai/analyze-url', { url: urlInput });
          break;

        case 'image':
        case 'audio':
        case 'video':
          if (!file) {
            setError(`Please select a ${activeTab} file to analyze.`);
            setIsAnalyzing(false);
            return;
          }
          const formData = new FormData();
          formData.append('file', file);
          response = await api.post(`/ai/analyze-${activeTab}`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
            timeout: 120000, // 2 min timeout for large files
          });
          break;
      }

      if (response?.data) {
        setResult(response.data);
      }
    } catch (err: any) {
      console.error('Analysis error:', err);
      const msg = err.response?.data?.message || err.message || 'Analysis failed. Please try again.';
      setError(msg);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleFileSelect = (selectedFile: File) => {
    setFile(selectedFile);
    setResult(null);
    setError(null);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      handleFileSelect(droppedFile);
    }
  };

  const resetAnalysis = () => {
    setFile(null);
    setResult(null);
    setError(null);
    setTextInput('');
    setUrlInput('');
  };

  const switchTab = (type: AnalysisType) => {
    setActiveTab(type);
    setResult(null);
    setError(null);
    setFile(null);
  };

  const getRiskColor = (level: RiskLevel) => {
    switch (level) {
      case 'reliable':
        return 'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-950';
      case 'suspicious':
        return 'text-yellow-600 dark:text-yellow-400 bg-yellow-50 dark:bg-yellow-950';
      case 'high-risk':
        return 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950';
    }
  };

  const getRiskIcon = (level: RiskLevel) => {
    switch (level) {
      case 'reliable':
        return <CheckCircle2 className="w-6 h-6" />;
      case 'suspicious':
        return <AlertTriangle className="w-6 h-6" />;
      case 'high-risk':
        return <AlertTriangle className="w-6 h-6" />;
    }
  };

  const getRiskLabel = (level: RiskLevel) => {
    switch (level) {
      case 'reliable': return 'True';
      case 'suspicious': return 'Suspicious';
      case 'high-risk': return 'Fake';
    }
  };

  const currentTab = TABS.find(t => t.type === activeTab)!;

  return (
    <div className="min-h-[calc(100vh-64px)] bg-gray-50 dark:bg-[#0B1120] py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            AI Content Analysis
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400">
            Upload text, images, audio, video, or a URL for instant AI-powered verification
          </p>
        </div>

        {/* Tabs */}
        <div className="flex justify-center mb-8">
          <div className="inline-flex bg-white dark:bg-[#0F1629] rounded-2xl p-1.5 shadow-lg border border-gray-200 dark:border-gray-800">
            {TABS.map((tab) => (
              <button
                key={tab.type}
                onClick={() => switchTab(tab.type)}
                className={`flex items-center gap-2 px-5 py-3 rounded-xl font-medium transition-all duration-200 ${activeTab === tab.type
                    ? 'bg-[#1E3A8A] dark:bg-[#06B6D4] text-white shadow-md'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800'
                  }`}
              >
                {tab.icon}
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Input Area (only show when no result) */}
        {!result && !isAnalyzing && (
          <div className="bg-white dark:bg-[#0F1629] rounded-2xl shadow-lg p-8 border border-gray-200 dark:border-gray-800 mb-6">
            {/* Text Input */}
            {activeTab === 'text' && (
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                  Enter text to analyze
                </label>
                <textarea
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  placeholder="Paste the text content you want to verify — news articles, social media posts, claims, statements..."
                  className="w-full h-48 p-4 rounded-xl bg-gray-50 dark:bg-[#0B1120] border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-[#1E3A8A] dark:focus:ring-[#06B6D4] focus:border-transparent outline-none resize-none transition-all"
                  maxLength={50000}
                />
                <div className="flex justify-between mt-2">
                  <span className="text-xs text-gray-400">{textInput.length.toLocaleString()} / 50,000 characters</span>
                </div>
              </div>
            )}

            {/* URL Input */}
            {activeTab === 'url' && (
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                  Enter URL to analyze
                </label>
                <div className="flex gap-3">
                  <div className="flex-1 relative">
                    <Link2 className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="url"
                      value={urlInput}
                      onChange={(e) => setUrlInput(e.target.value)}
                      placeholder="https://example.com/article"
                      className="w-full pl-12 pr-4 py-4 rounded-xl bg-gray-50 dark:bg-[#0B1120] border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-[#1E3A8A] dark:focus:ring-[#06B6D4] focus:border-transparent outline-none transition-all"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* File Upload (Image, Audio, Video) */}
            {(activeTab === 'image' || activeTab === 'audio' || activeTab === 'video') && (
              <div>
                {!file ? (
                  <div
                    className={`border-2 border-dashed rounded-xl p-12 text-center transition-all cursor-pointer ${isDragging
                        ? 'border-[#06B6D4] bg-[#06B6D4]/5'
                        : 'border-gray-300 dark:border-gray-700 hover:border-[#1E3A8A] dark:hover:border-[#06B6D4]'
                      }`}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <div className="bg-[#1E3A8A]/10 dark:bg-[#06B6D4]/10 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <Upload className="w-8 h-8 text-[#1E3A8A] dark:text-[#06B6D4]" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                      Drag & drop or click to upload
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {activeTab === 'image' && 'Supported: JPG, PNG, GIF, WebP (max 20MB)'}
                      {activeTab === 'audio' && 'Supported: MP3, WAV, OGG, M4A (max 50MB)'}
                      {activeTab === 'video' && 'Supported: MP4, AVI, MOV, WebM (max 100MB)'}
                    </p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      className="hidden"
                      accept={currentTab.accept}
                      onChange={(e) => {
                        const selectedFile = e.target.files?.[0];
                        if (selectedFile) handleFileSelect(selectedFile);
                      }}
                    />
                  </div>
                ) : (
                  <div className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-[#0B1120] rounded-xl">
                    <div className="bg-[#1E3A8A]/10 dark:bg-[#06B6D4]/10 p-3 rounded-xl">
                      {activeTab === 'image' && <Image className="w-6 h-6 text-[#1E3A8A] dark:text-[#06B6D4]" />}
                      {activeTab === 'audio' && <Music className="w-6 h-6 text-[#1E3A8A] dark:text-[#06B6D4]" />}
                      {activeTab === 'video' && <Video className="w-6 h-6 text-[#1E3A8A] dark:text-[#06B6D4]" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 dark:text-white truncate">{file.name}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {(file.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                    <button
                      onClick={(e) => { e.stopPropagation(); setFile(null); }}
                      className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="mt-4 p-4 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 rounded-xl flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
              </div>
            )}

            {/* Analyze Button */}
            <button
              onClick={handleAnalyze}
              disabled={isAnalyzing}
              className="w-full mt-6 bg-[#1E3A8A] hover:bg-[#1E3A8A]/90 dark:bg-[#06B6D4] dark:hover:bg-[#06B6D4]/90 text-white px-6 py-4 rounded-xl font-semibold shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <Shield className="w-5 h-5" />
              Analyze with AI
            </button>
          </div>
        )}

        {/* Loading State */}
        {isAnalyzing && (
          <div className="bg-white dark:bg-[#0F1629] rounded-2xl shadow-lg p-12 text-center border border-gray-200 dark:border-gray-800">
            <div className="bg-[#1E3A8A]/10 dark:bg-[#06B6D4]/10 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Loader2 className="w-10 h-10 text-[#1E3A8A] dark:text-[#06B6D4] animate-spin" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Analyzing {activeTab} with AI...
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              {activeTab === 'text' && 'Checking for misinformation, bias, and manipulation...'}
              {activeTab === 'image' && 'Scanning for deepfakes, edits, and visual manipulation...'}
              {activeTab === 'audio' && 'Transcribing audio and analyzing content...'}
              {activeTab === 'video' && 'Extracting frames, transcribing audio, and analyzing...'}
              {activeTab === 'url' && 'Fetching page content and analyzing credibility...'}
            </p>
          </div>
        )}

        {/* Results Display */}
        {result && (
          <div className="space-y-6">
            {/* Credibility Score + Risk Badge */}
            <div className="bg-white dark:bg-[#0F1629] rounded-2xl shadow-lg p-8 border border-gray-200 dark:border-gray-800">
              <div className="flex flex-col md:flex-row items-center gap-8">
                {/* Score Circle */}
                <div className="relative">
                  <svg className="w-40 h-40 transform -rotate-90">
                    <circle
                      cx="80" cy="80" r="70"
                      stroke="currentColor" strokeWidth="12" fill="none"
                      className="text-gray-200 dark:text-gray-700"
                    />
                    <circle
                      cx="80" cy="80" r="70"
                      stroke="currentColor" strokeWidth="12" fill="none"
                      strokeDasharray={`${2 * Math.PI * 70}`}
                      strokeDashoffset={`${2 * Math.PI * 70 * (1 - result.credibilityScore / 100)}`}
                      className={
                        result.riskLevel === 'reliable'
                          ? 'text-green-500'
                          : result.riskLevel === 'suspicious'
                            ? 'text-yellow-500'
                            : 'text-red-500'
                      }
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <div className="text-4xl font-bold text-gray-900 dark:text-white">
                        {result.credibilityScore}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">/ 100</div>
                    </div>
                  </div>
                </div>

                {/* Info */}
                <div className="flex-1 text-center md:text-left">
                  {/* Risk Badge */}
                  <div className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-lg mb-4 ${getRiskColor(result.riskLevel)}`}>
                    {getRiskIcon(result.riskLevel)}
                    <span>{getRiskLabel(result.riskLevel)}</span>
                  </div>

                  {/* Confidence */}
                  <div className="mb-3">
                    <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Confidence: </span>
                    <span className={`text-sm font-bold ${result.confidence === 'high' ? 'text-green-600 dark:text-green-400' :
                        result.confidence === 'medium' ? 'text-yellow-600 dark:text-yellow-400' :
                          'text-red-600 dark:text-red-400'
                      }`}>
                      {result.confidence?.toUpperCase()}
                    </span>
                  </div>

                  {/* Explanation */}
                  <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                    {result.reasoning}
                  </p>

                  {/* Transcription (for audio/video) */}
                  {result.transcription && (
                    <div className="mt-4 p-4 bg-gray-50 dark:bg-[#0B1120] rounded-xl">
                      <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Transcription:</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400 italic">"{result.transcription}"</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Metric Cards */}
            <div className="grid md:grid-cols-2 gap-6">
              <MetricCard
                title="Fake Probability"
                value={result.fakeProb}
                icon={<Shield className="w-6 h-6" />}
              />
              <MetricCard
                title="Bias Level"
                value={result.biasLevel}
                icon={<AlertTriangle className="w-6 h-6" />}
              />
              <MetricCard
                title="Emotional Manipulation"
                value={result.emotionalManipulation}
                icon={<AlertTriangle className="w-6 h-6" />}
              />
              {result.deepfakeDetection !== null && result.deepfakeDetection !== undefined && (
                <MetricCard
                  title="Deepfake Detection"
                  value={result.deepfakeDetection}
                  icon={<Shield className="w-6 h-6" />}
                />
              )}
            </div>

            {/* Manipulation flag */}
            {result.detected_manipulation && (
              <div className="p-4 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 rounded-xl flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-red-700 dark:text-red-400">Manipulation Detected</h4>
                  <p className="text-sm text-red-600 dark:text-red-400 mt-1">
                    AI has detected signs of manipulation in this content. Exercise caution.
                  </p>
                </div>
              </div>
            )}

            {/* Analyze Another */}
            <button
              onClick={resetAnalysis}
              className="w-full bg-[#1E3A8A] hover:bg-[#1E3A8A]/90 dark:bg-[#06B6D4] dark:hover:bg-[#06B6D4]/90 text-white px-6 py-4 rounded-xl font-semibold shadow-lg transition-all"
            >
              Analyze Another Content
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function MetricCard({ title, value, icon }: { title: string; value: number; icon: React.ReactNode }) {
  return (
    <div className="bg-white dark:bg-[#0F1629] rounded-2xl shadow-lg p-6 border border-gray-200 dark:border-gray-800">
      <div className="flex items-center justify-between mb-4">
        <h4 className="font-semibold text-gray-900 dark:text-white">{title}</h4>
        <div className="text-[#1E3A8A] dark:text-[#06B6D4]">{icon}</div>
      </div>
      <div className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
        {value}%
      </div>
      <div className="w-full bg-gray-200 dark:bg-gray-800 rounded-full h-2">
        <div
          className={`h-2 rounded-full transition-all duration-500 ${value < 30 ? 'bg-green-500' : value < 60 ? 'bg-yellow-500' : 'bg-red-500'
            }`}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}