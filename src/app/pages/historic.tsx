import { useState, useEffect } from 'react';
import { FileText, Image, Music, Video, Globe, AlertTriangle, CheckCircle, Loader2 } from 'lucide-react';
import api from '../services/api';

type RiskLevel = 'reliable' | 'suspicious' | 'high-risk';

interface AnalysisRecord {
  id: number;
  type: 'text' | 'image' | 'audio' | 'video' | 'url';
  original_input: string;
  ai_score: number;
  ai_explanation: string;
  full_result: {
    credibilityScore: number;
    riskLevel: RiskLevel;
    fakeProb: number;
    biasLevel: number;
    emotionalManipulation: number;
    deepfakeDetection: number | null;
    reasoning: string;
  };
  created_at: string;
}

const typeIcons: Record<string, React.ReactNode> = {
  text: <FileText className="w-4 h-4" />,
  image: <Image className="w-4 h-4" />,
  audio: <Music className="w-4 h-4" />,
  video: <Video className="w-4 h-4" />,
  url: <Globe className="w-4 h-4" />,
};

export function Reports() {
  const [reports, setReports] = useState<AnalysisRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const response = await api.get('/ai/history');
      if (response.data?.success) {
        setReports(response.data.data);
      }
    } catch (err: any) {
      console.error('Failed to fetch history:', err);
      setError(err.response?.data?.message || 'Failed to load analysis history.');
    } finally {
      setLoading(false);
    }
  };

  const getRiskBadge = (level: RiskLevel) => {
    const styles: Record<RiskLevel, string> = {
      reliable: 'bg-green-50 dark:bg-green-950 text-green-600 dark:text-green-400',
      suspicious: 'bg-yellow-50 dark:bg-yellow-950 text-yellow-600 dark:text-yellow-400',
      'high-risk': 'bg-red-50 dark:bg-red-950 text-red-600 dark:text-red-400',
    };
    return styles[level] || styles.suspicious;
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return {
      date: d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }),
      time: d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    };
  };

  return (
    <div className="min-h-[calc(100vh-64px)] bg-gray-50 dark:bg-[#0B1120] py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            Analysis History
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400">
            View detailed results for all analyzed content
          </p>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="bg-white dark:bg-[#0F1629] rounded-2xl shadow-lg p-12 text-center border border-gray-200 dark:border-gray-800">
            <Loader2 className="w-10 h-10 text-[#1E3A8A] dark:text-[#06B6D4] animate-spin mx-auto mb-4" />
            <p className="text-gray-600 dark:text-gray-400">Loading analysis history...</p>
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="bg-white dark:bg-[#0F1629] rounded-2xl shadow-lg p-12 text-center border border-gray-200 dark:border-gray-800">
            <AlertTriangle className="w-10 h-10 text-red-500 mx-auto mb-4" />
            <p className="text-red-600 dark:text-red-400 mb-4">{error}</p>
            <button
              onClick={fetchHistory}
              className="px-6 py-2 bg-[#1E3A8A] dark:bg-[#06B6D4] text-white rounded-xl font-medium hover:opacity-90 transition-opacity"
            >
              Retry
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && reports.length === 0 && (
          <div className="bg-white dark:bg-[#0F1629] rounded-2xl shadow-lg p-12 text-center border border-gray-200 dark:border-gray-800">
            <FileText className="w-10 h-10 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">No analyses yet</h3>
            <p className="text-gray-500 dark:text-gray-400">
              Go to the Analyze page to start verifying content with AI.
            </p>
          </div>
        )}

        {/* Results Table */}
        {!loading && !error && reports.length > 0 && (
          <div className="bg-white dark:bg-[#0F1629] rounded-2xl shadow-lg overflow-hidden border border-gray-200 dark:border-gray-800">
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-[#0B1120] border-b border-gray-200 dark:border-gray-800">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 dark:text-white">Type</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 dark:text-white">Input</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 dark:text-white">Date & Time</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 dark:text-white">Score</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 dark:text-white">Risk Level</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                  {reports.map((report) => {
                    const { date, time } = formatDate(report.created_at);
                    const riskLevel = report.full_result?.riskLevel || 'suspicious';
                    const score = report.ai_score || report.full_result?.credibilityScore || 0;
                    return (
                      <tr key={report.id} className="hover:bg-gray-50 dark:hover:bg-[#0B1120] transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="bg-[#1E3A8A]/10 dark:bg-[#06B6D4]/10 text-[#1E3A8A] dark:text-[#06B6D4] p-2 rounded-lg">
                              {typeIcons[report.type] || <FileText className="w-4 h-4" />}
                            </div>
                            <span className="font-medium text-gray-900 dark:text-white capitalize">
                              {report.type}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 max-w-[200px]">
                          <span className="text-gray-600 dark:text-gray-400 truncate block">
                            {report.original_input ? report.original_input.substring(0, 60) + (report.original_input.length > 60 ? '...' : '') : '—'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-gray-600 dark:text-gray-400">
                          {date} at {time}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <span className="text-2xl font-bold text-gray-900 dark:text-white">
                              {score}
                            </span>
                            <div className="w-16 bg-gray-200 dark:bg-gray-800 rounded-full h-2">
                              <div
                                className={`h-2 rounded-full ${score >= 70 ? 'bg-green-500' : score >= 50 ? 'bg-yellow-500' : 'bg-red-500'
                                  }`}
                                style={{ width: `${score}%` }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg font-medium ${getRiskBadge(riskLevel)}`}>
                            {riskLevel === 'reliable' ? (
                              <CheckCircle className="w-4 h-4" />
                            ) : (
                              <AlertTriangle className="w-4 h-4" />
                            )}
                            <span className="capitalize">{riskLevel.replace('-', ' ')}</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden divide-y divide-gray-200 dark:divide-gray-800">
              {reports.map((report) => {
                const { date, time } = formatDate(report.created_at);
                const riskLevel = report.full_result?.riskLevel || 'suspicious';
                const score = report.ai_score || report.full_result?.credibilityScore || 0;
                return (
                  <div key={report.id} className="p-6">
                    <div className="flex items-start gap-3 mb-4">
                      <div className="bg-[#1E3A8A]/10 dark:bg-[#06B6D4]/10 text-[#1E3A8A] dark:text-[#06B6D4] p-2 rounded-lg">
                        {typeIcons[report.type] || <FileText className="w-5 h-5" />}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 dark:text-white mb-1 capitalize">
                          {report.type} Analysis
                        </h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {date} at {time}
                        </p>
                        {report.original_input && (
                          <p className="text-sm text-gray-400 dark:text-gray-500 mt-1 truncate">
                            {report.original_input.substring(0, 80)}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">Score</div>
                        <div className="text-2xl font-bold text-gray-900 dark:text-white">{score}</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">Risk Level</div>
                        <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg font-medium text-sm ${getRiskBadge(riskLevel)}`}>
                          {riskLevel === 'reliable' ? (
                            <CheckCircle className="w-3 h-3" />
                          ) : (
                            <AlertTriangle className="w-3 h-3" />
                          )}
                          <span className="capitalize">{riskLevel.replace('-', ' ')}</span>
                        </div>
                      </div>
                    </div>
                    {report.ai_explanation && (
                      <p className="mt-3 text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                        {report.ai_explanation}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}