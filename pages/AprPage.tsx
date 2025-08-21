import { useState } from 'react';
import { FileUpload } from '../components/FileUpload';
import { ReviewOutput } from '../components/ReviewOutput';
import { MistralService } from '../services/mistralApi';

interface AnalysisResult {
  summary: string;
  issues: Array<{
    type: string;
    severity: 'Critical' | 'High' | 'Medium' | 'Low';
    description: string;
    location?: string;
    correction?: string;
  }>;
  complianceScore: number;
  recommendations: string[];
  readyForSubmission: boolean;
}
import { FileText, Upload, ChevronUp, ChevronDown, AlertCircle } from 'lucide-react';
import { Button } from '../components/ui/buttons';
import { Header } from '../components/Header';
import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist/legacy/build/pdf';
import Tesseract from 'tesseract.js';

export function AprPage() {
	const [formPdf, setFormPdf] = useState<File | null>(null);
	const [supportingFiles, setSupportingFiles] = useState<File[]>([]);
	const [reviewOutput, setReviewOutput] = useState<string | AnalysisResult>('');
	const [isAnalyzing, setIsAnalyzing] = useState(false);
	const [analysisProgress, setAnalysisProgress] = useState<string>('');
	const [isUploadSectionCollapsed, setIsUploadSectionCollapsed] = useState(false);
	const [systemPromptsList, setSystemPromptsList] = useState<string[] | null>(null);
	const [extractionResult, setExtractionResult] = useState<string | null>(null);
	const [testFile, setTestFile] = useState<File | null>(null);

	const handleAnalyze = async () => {
		if (!formPdf) return;

		// Get API key from environment variables
		const apiKey = import.meta.env.VITE_MISTRAL_API_KEY;
    
		if (!apiKey) {
			setReviewOutput(`# Configuration Error\n\n**Missing API Key**\n\nThe Mistral API key is not configured. Please contact the administrator to set up the VITE_MISTRAL_API_KEY environment variable.\n\n**For Administrators:**\n- Add VITE_MISTRAL_API_KEY to your Netlify environment variables\n- Redeploy the application after adding the key`);
			return;
		}

		setIsAnalyzing(true);
		setReviewOutput('');
		setIsUploadSectionCollapsed(true); // Collapse upload section when analysis starts
    
		try {
			const mistralService = new MistralService(apiKey);

			// Step 1: Process the main Form APR with Mistral OCR
			setAnalysisProgress('Regal AI is now processing your form...');
			const mainDocument = await mistralService.processDocumentWithOCR(formPdf);
      
			console.log('Main document processed:', {
				textLength: mainDocument.text.length,
				confidence: mainDocument.confidence
			});

			// Step 2: Process supporting documents if any
			let supportingDocuments: string[] = [];
			if (supportingFiles.length > 0) {
				setAnalysisProgress('Processing supporting documents...');
				supportingDocuments = await mistralService.processSupportingDocuments(supportingFiles);
				console.log('Supporting documents processed:', supportingDocuments.length);
			}

			// Step 3: Perform FEMA compliance analysis
			setAnalysisProgress('Analyzing document for FEMA compliance...');
			const analysis = await mistralService.analyzeDocumentForCompliance(
				mainDocument.text,
				supportingDocuments
			);

			setReviewOutput(analysis);
			setAnalysisProgress('');
      
		} catch (error) {
			console.error('Analysis failed:', error);
			const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      
			let errorReport = `# Analysis Failed\n\n**Error:** ${errorMessage}\n\n`;
      
			if (errorMessage.includes('401') || errorMessage.includes('unauthorized')) {
				errorReport += `**Possible causes:**\n- Invalid API key configuration\n- API key doesn't have access to Mistral OCR\n- API key has expired\n\n**Solutions:**\n- Contact administrator to verify API key configuration\n- Check if the Mistral account has OCR access enabled\n- Administrator may need to generate a new API key`;
			} else if (errorMessage.includes('429') || errorMessage.includes('rate limit')) {
				errorReport += `**Rate limit exceeded**\n- Please wait a few minutes before trying again\n- Contact administrator if this persists`;
			} else if (errorMessage.includes('413') || errorMessage.includes('too large')) {
				errorReport += `**Document too large**\n- Try reducing the PDF file size\n- Split large documents into smaller parts`;
			} else {
				errorReport += `**General troubleshooting:**\n- Check your internet connection\n- Ensure the PDF file is not corrupted\n- Try with a smaller document first\n- Contact support if the issue persists`;
			}
      
			setReviewOutput(errorReport);
			setAnalysisProgress('');
		} finally {
			setIsAnalyzing(false);
		}
	};

	return (
		<div className="min-h-screen bg-white">
			{/* Consistent Header with Back Button */}
    <Header />			{/* Main content with consistent container */}
			<div className="bg-gradient-to-b from-brand-light/10 to-white">
				<div className="max-w-7xl mx-auto px-6 lg:px-8 py-16">
					{/* Main Title - Consistent spacing */}
					<div className="text-center mb-16">
						<div className="flex items-center justify-center gap-4 mb-8">
							<div className="w-16 h-16 bg-brand-dark rounded-2xl flex items-center justify-center shadow-card">
								<FileText className="w-8 h-8 text-white" strokeWidth={2} />
							</div>
							<h2 className="text-5xl font-bold text-text">
								Form APR Reconciler
							</h2>
						</div>
						{/* Fixed subline with high contrast */}
						<div className="bg-white/80 backdrop-blur-sm rounded-2xl px-8 py-4 inline-block shadow-card border border-grey/10">
							<p className="text-xl text-text font-medium">
								FEMA Compliance Review powered by Regal AI
							</p>
						</div>
					</div>

					{/* 12-column grid layout */}
					<div className="grid lg:grid-cols-12 gap-12">
						{/* Left Sidebar - 4 columns */}
						<div className="lg:col-span-4 space-y-8">
							{/* Upload Section - Collapsible */}
							<div className="bg-white rounded-2xl shadow-card border border-grey/10">
								<div 
									className="flex items-center justify-between p-8 cursor-pointer group"
									onClick={() => setIsUploadSectionCollapsed(!isUploadSectionCollapsed)}
								>
									<div className="flex items-center gap-4">
										<div className="w-12 h-12 bg-brand-light rounded-xl flex items-center justify-center">
											<Upload className="w-6 h-6 text-brand-dark" strokeWidth={2} />
										</div>
										<h3 className="text-xl font-semibold text-text">
											Upload Documents
										</h3>
									</div>
									<div className="text-grey group-hover:text-text transition-colors">
										{isUploadSectionCollapsed ? (
											<ChevronDown className="w-5 h-5" strokeWidth={2} />
										) : (
											<ChevronUp className="w-5 h-5" strokeWidth={2} />
										)}
									</div>
								</div>
                
																{!isUploadSectionCollapsed && (
									<div className="px-8 pb-8 space-y-6">
										<FileUpload
											formPdf={formPdf}
											supportingFiles={supportingFiles}
											onFormPdfChange={setFormPdf}
											onSupportingFilesChange={setSupportingFiles}
										/>
										</div>

								)}
							</div>

							{/* Analyze Button */}
							<Button
								onClick={handleAnalyze}
								disabled={!formPdf || isAnalyzing}
								size="lg"
								className="w-full"
							>
								{isAnalyzing ? (
									<div className="flex items-center justify-center gap-3">
										<div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
										{analysisProgress || 'Analyzing Documents...'}
									</div>
								) : (
									'Start Analysis'
								)}
							</Button>

							{/* Show system prompts (dev/test) */}
							<Button
								variant="outline"
								size="md"
								className="w-full mt-3"
								onClick={() => {
									const apiKey = import.meta.env.VITE_MISTRAL_API_KEY || '';
									const svc = new MistralService(apiKey);
									const prompts = svc.getSystemPrompts();
									console.log('Mistral system prompts:', prompts);
									setSystemPromptsList(prompts.length ? prompts : null);
								}}
							>
								Show System Prompts
							</Button>

							{systemPromptsList && (
								<div className="mt-4 bg-white rounded-lg border p-4 text-sm">
									<h4 className="font-medium mb-2">System Prompts (preview)</h4>
									<ul className="list-disc list-inside space-y-1">
										{systemPromptsList.map((p, i) => (
											<li key={i}><strong>Prompt {i}:</strong> {p}</li>
										))}
									</ul>
								</div>
							)}

							{/* UIN Extraction Test - Any file */}
							<div className="mt-6">
								<label className="block text-sm font-medium mb-2">Choose a file to extract UIN from</label>
								<input
									type="file"
									accept="*/*"
									onChange={(e) => setTestFile(e.target.files?.[0] || null)}
									className="mb-3"
								/>
								<Button
									variant="primary"
									size="md"
									onClick={async () => {
										if (!testFile) return alert('Select a file first');
										let text = '';
										try {
											text = await testFile.text();
										} catch (e) {
											text = `File: ${testFile.name}`;
										}

										// If PDF, try to extract text using pdfjs first
										let combinedText = text;
										if (testFile.name.toLowerCase().endsWith('.pdf') || testFile.type === 'application/pdf') {
											try {
												// Use CDN worker to avoid bundling issues with Vite
												GlobalWorkerOptions.workerSrc = 'https://unpkg.com/pdfjs-dist@2.16.105/build/pdf.worker.min.js';
												const arrayBuffer = await testFile.arrayBuffer();
												const loadingTask = getDocument({ data: arrayBuffer });
												const pdf = await loadingTask.promise;
												let pagesText: string[] = [];
												for (let i = 1; i <= pdf.numPages; i++) {
													const page = await pdf.getPage(i);
													const content = await page.getTextContent();
													const strings = content.items.map((it: any) => it.str || '').join(' ');
													pagesText.push(strings);
												}
												combinedText = pagesText.join('\n');

												// If pdfjs didn't extract meaningful text, attempt OCR on first page
												if (combinedText.trim().length < 10) {
													try {
														const firstPage = await pdf.getPage(1);
														const viewport = firstPage.getViewport({ scale: 2 });
														const canvas = document.createElement('canvas');
														canvas.width = Math.floor(viewport.width);
														canvas.height = Math.floor(viewport.height);
														const ctx = canvas.getContext('2d');
														if (ctx) {
															await firstPage.render({ canvasContext: ctx, viewport }).promise;
															// Run Tesseract OCR on the rendered canvas (first page only)
															try {
																// Use the high-level recognize API to avoid worker lifecycle differences across versions
																const { data } = await (Tesseract as any).recognize(canvas, 'eng');
																const ocrText = data?.text || '';
																if (ocrText.trim().length > 0) {
																	combinedText = ocrText;
																}
															} catch (ocrErr) {
																console.warn('PDF OCR failed:', ocrErr);
															}
														}
													} catch (ocrErr) {
														console.warn('PDF OCR failed:', ocrErr);
													}
												}
											} catch (pdfErr) {
												console.warn('PDF text extraction failed, falling back to raw text:', pdfErr);
											}
										}

										// Try local regex extraction first to avoid huge prompt/token errors
										const regexes = [
											/Unique Identification Number\s*\(UIN\)\s*Allotted\s*[:\-]\s*([A-Za-z0-9]+)/i,
											/Unique Identification Number\s*[:\-]\s*([A-Za-z0-9]+)/i,
											/\bUIN\b\s*[:\-]\s*([A-Za-z0-9]+)/i,
											/Allotted\s*[:\-]\s*([A-Za-z0-9]+)/i
										];
										let found: string | null = null;
										for (const r of regexes) {
											const m = combinedText.match(r);
											if (m && m[1]) { found = m[1].trim(); break; }
										}

										if (found) {
											// Build the exact output format required (one line per character)
											const chars = Array.from(found);
											const lines = chars.map((c, i) => `"uin_${i}": "${c}" - "RBI UIN Allotment Letter",`);
											setExtractionResult(lines.join('\n'));
											console.log('Local UIN extraction succeeded:', found);
											return;
										}

										// If input is huge, avoid calling the model — give guidance
										if (text.length > 200000) {
											setExtractionResult('File too large to process via model. Try a smaller file or copy/paste the UIN line.');
											return;
										}

										// Fallback: call the model (careful with large inputs)
										setExtractionResult('Processing...');
										const apiKey = import.meta.env.VITE_MISTRAL_API_KEY || '';
										const svc = new MistralService(apiKey);
										try {
											const out = await svc.extractUINFromText(text);
											setExtractionResult(out || 'No output');
										} catch (err) {
											setExtractionResult('Extraction failed - see console');
											console.error('UIN extraction failed: –', err);
										}
									}}
								>
									Extract UIN from file
								</Button>
								{extractionResult && (
									<div className="mt-3 bg-white border rounded-lg p-3 text-sm whitespace-pre-wrap">
										<strong>Extraction output:</strong>
										<div>{extractionResult}</div>
									</div>
								)}
							</div>

							{/* Progress Info */}
							{isAnalyzing && analysisProgress && (
								<div className="bg-white border border-brand-dark/20 rounded-2xl p-6 shadow-card">
									<div className="flex items-center gap-3 mb-3">
										<div className="w-8 h-8 bg-brand-dark rounded-lg flex items-center justify-center">
											<AlertCircle className="w-4 h-4 text-white" strokeWidth={2} />
										</div>
										<p className="text-brand-dark font-semibold">
											{analysisProgress}
										</p>
									</div>
									<p className="text-text-light text-sm">
										Using Regal AI.
									</p>
								</div>
							)}
						</div>

						{/* Main Content - 8 columns */}
						<div className="lg:col-span-8">
							<div className="bg-white rounded-2xl shadow-card p-8 border border-grey/10">
								<h3 className="text-2xl font-semibold text-text mb-8 flex items-center gap-3">
									<div className="w-8 h-8 bg-mna-yellow rounded-lg flex items-center justify-center">
										<FileText className="w-4 h-4 text-white" strokeWidth={2} />
									</div>
									Review Results
								</h3>
								<ReviewOutput output={reviewOutput} isAnalyzing={isAnalyzing} />
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
