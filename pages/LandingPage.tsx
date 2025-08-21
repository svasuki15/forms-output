import React from 'react';
import { Link } from 'react-router-dom';
import { FileCheck, Shield, Zap, CheckCircle, ArrowRight, Upload, BarChart3, Download } from 'lucide-react';
import { Header } from '../components/Header';

const FeatureCard = ({ icon: Icon, title, description }: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
}) => (
  <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-300">
    <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-lg mb-4">
      <Icon className="h-6 w-6 text-blue-600" />
    </div>
    <h3 className="text-xl font-semibold text-gray-900 mb-2">{title}</h3>
    <p className="text-gray-600 leading-relaxed">{description}</p>
  </div>
);

const ProcessStep = ({ number, title, description }: {
  number: number;
  title: string;
  description: string;
}) => (
  <div className="flex items-start space-x-4">
    <div className="flex items-center justify-center w-8 h-8 bg-blue-600 text-white rounded-full font-semibold text-sm">
      {number}
    </div>
    <div className="flex-1">
      <h3 className="text-lg font-semibold text-gray-900 mb-1">{title}</h3>
      <p className="text-gray-600">{description}</p>
    </div>
  </div>
);

export function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <Header />
      
      {/* Hero Section */}
      <section className="pt-20 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              APR-Guardian
              <span className="block text-blue-600">Smart Form APR Review</span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Intelligent AI-powered review system for Form APR submissions under FEM (OI) Regulations, 2022. 
              Identify compliance issues, validate data consistency, and ensure regulatory adherence before submission.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/apr-review"
                className="inline-flex items-center px-8 py-4 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors duration-200 shadow-lg hover:shadow-xl"
              >
                Start APR Review
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
              <a
                href="#features"
                className="inline-flex items-center px-8 py-4 bg-white text-blue-600 font-semibold rounded-lg hover:bg-gray-50 transition-colors duration-200 shadow-lg"
              >
                Learn More
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Why Choose APR-Guardian?
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Advanced AI technology meets regulatory expertise to deliver comprehensive Form APR validation
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <FeatureCard
              icon={Shield}
              title="Regulatory Compliance"
              description="Comprehensive validation against FEM (OI) Regulations, 2022, ensuring your Form APR meets all regulatory requirements and submission standards."
            />
            <FeatureCard
              icon={FileCheck}
              title="Multi-Document Analysis"
              description="Process Form APR alongside supporting documents including Financial Statements, IOR Reports, and Form FCs for complete validation."
            />
            <FeatureCard
              icon={Zap}
              title="Instant Results"
              description="Get detailed compliance reports in seconds with AI-powered document processing and intelligent cross-referencing capabilities."
            />
            <FeatureCard
              icon={CheckCircle}
              title="Error Detection"
              description="Identify calculation errors, inconsistencies, missing data, and compliance gaps before submission to prevent regulatory delays."
            />
            <FeatureCard
              icon={BarChart3}
              title="Detailed Analytics"
              description="Comprehensive issue classification with severity levels, corrective actions, and detailed explanations for each finding."
            />
            <FeatureCard
              icon={Download}
              title="Export Reports"
              description="Download detailed analysis reports for record-keeping, team collaboration, and regulatory submission preparation."
            />
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              How It Works
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Simple three-step process to validate your Form APR submission
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mx-auto mb-4">
                <Upload className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Upload Documents</h3>
              <p className="text-gray-600">
                Upload your Form APR and supporting documents (PDF, XLSX, CSV formats supported)
              </p>
            </div>
            
            <div className="text-center">
              <div className="flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mx-auto mb-4">
                <BarChart3 className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">AI Analysis</h3>
              <p className="text-gray-600">
                Our AI processes documents, validates data consistency, and checks regulatory compliance
              </p>
            </div>
            
            <div className="text-center">
              <div className="flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mx-auto mb-4">
                <Download className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Get Results</h3>
              <p className="text-gray-600">
                Receive detailed compliance report with issues, severity levels, and corrective actions
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Detailed Process Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Comprehensive Review Process
            </h2>
            <p className="text-xl text-gray-600">
              Our AI follows a systematic approach to ensure thorough validation
            </p>
          </div>
          
          <div className="space-y-8">
            <ProcessStep
              number={1}
              title="Document Validation"
              description="Verify Form APR authenticity, check for mandatory supporting documents, and validate document integrity."
            />
            <ProcessStep
              number={2}
              title="Data Extraction"
              description="Advanced OCR processing to extract data from all uploaded documents with high accuracy and confidence."
            />
            <ProcessStep
              number={3}
              title="Cross-Reference Analysis"
              description="Compare Form APR entries with supporting documents including Financial Statements, IOR Reports, and Form FCs."
            />
            <ProcessStep
              number={4}
              title="Compliance Validation"
              description="Check adherence to FEM (OI) Regulations, 2022, including calculation accuracy and regulatory requirements."
            />
            <ProcessStep
              number={5}
              title="Issue Classification"
              description="Categorize findings by severity (Critical, High, Medium, Low) with detailed corrective actions."
            />
            <ProcessStep
              number={6}
              title="Report Generation"
              description="Generate comprehensive review report with executive summary, detailed findings, and submission readiness verdict."
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-blue-600">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Ready to Validate Your Form APR?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Join thousands of professionals who trust APR-Guardian for their compliance needs
          </p>
          <Link
            to="/apr-review"
            className="inline-flex items-center px-8 py-4 bg-white text-blue-600 font-semibold rounded-lg hover:bg-gray-100 transition-colors duration-200 shadow-lg hover:shadow-xl"
          >
            Start Your Review Now
            <ArrowRight className="ml-2 h-5 w-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <p className="text-gray-400">
            © 2024 APR-Guardian. Advanced AI-powered Form APR review system.
          </p>
        </div>
      </footer>
    </div>
  );
}
