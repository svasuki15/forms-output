import React from 'react';
import { Upload, FileText, X, AlertCircle } from 'lucide-react';

interface FileUploadProps {
  formPdf: File | null;
  supportingFiles: File[];
  onFormPdfChange: (file: File | null) => void;
  onSupportingFilesChange: (files: File[]) => void;
}

export function FileUpload({
  formPdf,
  supportingFiles,
  onFormPdfChange,
  onSupportingFilesChange
}: FileUploadProps) {
  const handleFormPdfChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    if (file && file.size > 10_000_000) {
      alert('File too large. Please upload a smaller PDF (max 10MB).');
      return;
    }
    onFormPdfChange(file);
  };

  const handleSupportingFilesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    onSupportingFilesChange([...supportingFiles, ...files]);
  };

  const removeSupportingFile = (index: number) => {
    const newFiles = supportingFiles.filter((_, i) => i !== index);
    onSupportingFilesChange(newFiles);
  };

  return (
    <div className="space-y-8">
      {/* Form APR Upload */}
      <div>
        <label className="block text-sm font-semibold text-text mb-3">
          Form APR (Required)
        </label>
        <div className="border-2 border-dashed border-grey/30 rounded-2xl p-8 text-center hover:border-brand-dark/50 transition-all duration-200 bg-gradient-to-br from-brand-light/20 to-transparent file-upload-area">
          <input
            type="file"
            accept=".pdf"
            onChange={handleFormPdfChange}
            className="hidden"
            id="form-pdf-upload"
          />
          <label htmlFor="form-pdf-upload" className="cursor-pointer block">
            {formPdf ? (
              <div className="flex items-center justify-center gap-3 text-brand-dark">
                <div className="w-12 h-12 bg-brand-dark rounded-xl flex items-center justify-center">
                  <FileText className="w-6 h-6 text-white" strokeWidth={2} />
                </div>
                <div className="text-left">
                  <p className="font-semibold">{formPdf.name}</p>
                  <p className="text-sm text-text-light">
                    {(formPdf.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
                <button
                  type="button"
                  className="ml-4 text-red-500 hover:text-red-700"
                  onClick={() => onFormPdfChange(null)}
                  aria-label="Remove PDF"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center gap-2">
                <Upload className="w-8 h-8 text-brand-dark" strokeWidth={2} />
                <span className="text-sm text-text-light">Click to upload PDF (max 10MB)</span>
              </div>
            )}
          </label>
        </div>
      </div>

      {/* Supporting Files Upload */}
      <div>
        <label className="block text-sm font-semibold text-text mb-3">
          Supporting Files (Optional)
        </label>
        <div className="border-2 border-dashed border-grey/30 rounded-2xl p-8 text-center hover:border-brand-dark/50 transition-all duration-200 bg-gradient-to-br from-brand-light/20 to-transparent file-upload-area">
          <input
            type="file"
            accept=".pdf,.xlsx,.csv"
            multiple
            onChange={handleSupportingFilesChange}
            className="hidden"
            id="supporting-files-upload"
          />
          <label htmlFor="supporting-files-upload" className="cursor-pointer block">
            <div className="flex flex-col items-center justify-center gap-2">
              <Upload className="w-8 h-8 text-brand-dark" strokeWidth={2} />
              <span className="text-sm text-text-light">Click to upload supporting files (PDF, XLSX, CSV)</span>
            </div>
          </label>
          {supportingFiles.length > 0 && (
            <div className="mt-4 space-y-2">
              {supportingFiles.map((file, idx) => (
                <div key={idx} className="flex items-center gap-2 justify-between bg-grey/10 rounded-lg px-3 py-2">
                  <FileText className="w-4 h-4 text-brand-dark" strokeWidth={2} />
                  <span className="text-sm font-medium">{file.name}</span>
                  <span className="text-xs text-text-light">{(file.size / 1024 / 1024).toFixed(2)} MB</span>
                  <button
                    type="button"
                    className="ml-2 text-red-500 hover:text-red-700"
                    onClick={() => removeSupportingFile(idx)}
                    aria-label="Remove supporting file"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* File Upload Guidance */}
      <div className="mt-6 text-xs text-text-light flex items-center gap-2">
        <AlertCircle className="w-4 h-4 text-yellow-500" />
        <span>
          <strong>Note:</strong> Please ensure your files are in PDF, XLSX, or CSV format. Large files may take longer to process.
        </span>
      </div>
    </div>
  );
}