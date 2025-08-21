import { Download, FileText, AlertCircle, CheckCircle, Clock, Copy, Brain } from 'lucide-react';
import { useState } from 'react';
import { Button } from './ui/buttons';

interface ReviewOutputProps {
  output: string | object;
  isAnalyzing: boolean;
}

export function ReviewOutput({ output, isAnalyzing }: ReviewOutputProps) {
  const [copied, setCopied] = useState(false);

  const handleDownload = () => {
    const analysisContent = typeof output === 'string' ? output : JSON.stringify(output, null, 2);
    const blob = new Blob([analysisContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `form-apr-analysis-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopy = async () => {
    const analysisContent = typeof output === 'string' ? output : JSON.stringify(output, null, 2);
    try {
      await navigator.clipboard.writeText(analysisContent);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const renderContent = () => {
    if (isAnalyzing) {
      return (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-16 h-16 bg-brand-light rounded-2xl flex items-center justify-center mb-6">
            <div className="w-8 h-8 border-2 border-brand-dark border-t-transparent rounded-full animate-spin"></div>
          </div>
          <h3 className="text-xl font-semibold text-text mb-2">AI Analysis in Progress</h3>
          <p className="text-text-light">Please wait while we analyze your documents...</p>
        </div>
      );
    }

    if (!output) {
      return (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-16 h-16 bg-grey/10 rounded-2xl flex items-center justify-center mb-6">
            <FileText className="w-8 h-8 text-grey" />
          </div>
          <h3 className="text-xl font-semibold text-text mb-2">No Analysis Yet</h3>
          <p className="text-text-light">Upload a document and click "Analyze" to get started.</p>
        </div>
      );
    }

    // Handle object output (structured format)
    if (typeof output === 'object' && output !== null) {
      const analysis = output as any;
      return (
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-grey/20">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-brand-dark rounded-lg flex items-center justify-center">
                <Brain className="w-4 h-4 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-text">AI Analysis Report</h3>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopy}
                className="flex items-center gap-2"
              >
                <Copy className="w-4 h-4" />
                {copied ? 'Copied!' : 'Copy'}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleDownload}
                className="flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Download
              </Button>
            </div>
          </div>

          {/* Summary */}
          {analysis.summary && (
            <div className="bg-brand-light/10 rounded-xl p-6">
              <h4 className="text-lg font-semibold text-text mb-3 flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-brand-dark" />
                Executive Summary
              </h4>
              <p className="text-text-light leading-relaxed">{analysis.summary}</p>
            </div>
          )}

          {/* Compliance Score */}
          {typeof analysis.complianceScore === 'number' && (
            <div className="bg-white rounded-xl border border-grey/20 p-6">
              <h4 className="text-lg font-semibold text-text mb-4 flex items-center gap-2">
                <Clock className="w-5 h-5 text-mna-yellow" />
                Compliance Score
              </h4>
              <div className="flex items-center gap-4">
                <div className="flex-1 bg-grey/10 rounded-full h-4">
                  <div 
                    className={`h-4 rounded-full transition-all duration-500 ${
                      analysis.complianceScore >= 80 ? 'bg-green-500' :
                      analysis.complianceScore >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${analysis.complianceScore}%` }}
                  ></div>
                </div>
                <span className="text-2xl font-bold text-text">{analysis.complianceScore}%</span>
              </div>
            </div>
          )}

          {/* Issues */}
          {analysis.issues && analysis.issues.length > 0 && (
            <div className="bg-white rounded-xl border border-grey/20 p-6">
              <h4 className="text-lg font-semibold text-text mb-4 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-red-500" />
                Issues Found ({analysis.issues.length})
              </h4>
              <div className="space-y-3">
                {analysis.issues.map((issue: any, index: number) => (
                  <div key={index} className="border border-grey/20 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <div className={`w-2 h-2 rounded-full mt-2 ${
                        issue.severity === 'Critical' ? 'bg-red-500' :
                        issue.severity === 'High' ? 'bg-orange-500' :
                        issue.severity === 'Medium' ? 'bg-yellow-500' : 'bg-blue-500'
                      }`}></div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className={`px-2 py-1 rounded-md text-xs font-medium ${
                            issue.severity === 'Critical' ? 'bg-red-100 text-red-700' :
                            issue.severity === 'High' ? 'bg-orange-100 text-orange-700' :
                            issue.severity === 'Medium' ? 'bg-yellow-100 text-yellow-700' : 'bg-blue-100 text-blue-700'
                          }`}>
                            {issue.severity}
                          </span>
                          <span className="text-sm text-text-light">{issue.type}</span>
                        </div>
                        <p className="text-text font-medium mb-2">{issue.description}</p>
                        {issue.location && (
                          <p className="text-sm text-text-light mb-2">
                            <strong>Location:</strong> {issue.location}
                          </p>
                        )}
                        {issue.correction && (
                          <p className="text-sm text-text-light">
                            <strong>Suggested Fix:</strong> {issue.correction}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recommendations */}
          {analysis.recommendations && analysis.recommendations.length > 0 && (
            <div className="bg-white rounded-xl border border-grey/20 p-6">
              <h4 className="text-lg font-semibold text-text mb-4 flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-500" />
                Recommendations
              </h4>
              <ul className="space-y-2">
                {analysis.recommendations.map((rec: string, index: number) => (
                  <li key={index} className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 bg-brand-dark rounded-full mt-2"></div>
                    <span className="text-text-light">{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Submission Status */}
          <div className={`rounded-xl p-6 ${
            analysis.readyForSubmission 
              ? 'bg-green-50 border border-green-200' 
              : 'bg-red-50 border border-red-200'
          }`}>
            <div className="flex items-center gap-3">
              {analysis.readyForSubmission ? (
                <CheckCircle className="w-6 h-6 text-green-600" />
              ) : (
                <AlertCircle className="w-6 h-6 text-red-600" />
              )}
              <div>
                <h4 className={`font-semibold ${
                  analysis.readyForSubmission ? 'text-green-800' : 'text-red-800'
                }`}>
                  {analysis.readyForSubmission ? 'Ready for Submission' : 'Not Ready for Submission'}
                </h4>
                <p className={`text-sm ${
                  analysis.readyForSubmission ? 'text-green-600' : 'text-red-600'
                }`}>
                  {analysis.readyForSubmission 
                    ? 'Your document meets the compliance requirements and can be submitted.'
                    : 'Please address the identified issues before submitting.'
                  }
                </p>
              </div>
            </div>
          </div>
        </div>
      );
    }

    // Handle string output (legacy format)
    const analysisContent = typeof output === 'string' ? output : JSON.stringify(output, null, 2);
    
    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-grey/20">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-brand-dark rounded-lg flex items-center justify-center">
              <Brain className="w-4 h-4 text-white" />
            </div>
            <h3 className="text-xl font-semibold text-text">Analysis Report</h3>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleCopy}
              className="flex items-center gap-2"
            >
              <Copy className="w-4 h-4" />
              {copied ? 'Copied!' : 'Copy'}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleDownload}
              className="flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Download
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="bg-grey/5 rounded-xl p-6">
          <pre className="whitespace-pre-wrap text-sm text-text-light font-mono leading-relaxed">
            {analysisContent}
          </pre>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full">
      {renderContent()}
    </div>
  );
}
