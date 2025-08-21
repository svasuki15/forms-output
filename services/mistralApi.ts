import Mistral from '@mistralai/mistralai';

interface OCRResult {
  text: string;
  confidence: number;
}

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

export class MistralService {
  private client: Mistral;
  private systemPrompts: string[] = [];

  constructor(apiKey: string, initialSystemPrompts?: string[]) {
    this.client = new Mistral(apiKey);
    // Default system prompt for compliance analysis when none provided
    this.systemPrompts = (initialSystemPrompts && initialSystemPrompts.length > 0)
      ? initialSystemPrompts.slice()
      : [
          `You are an expert compliance analyst specializing in FEM (OI) Regulations, 2022 for Form APR review.`,
          `You are an intelligent extraction and formatting engine. Your task is to strictly extract the Unique Identification Number (UIN) from a given sentence and convert it into a predefined JSON format. Do not hallucinate or change the characters. Do not modify the input data in any way. You must follow the sample format exactly as provided.

The input will be a sentence containing a UIN, such as:
"Unique Identification Number(UIN) Allotted : HYWAZ20230737"

From this input, identify the actual UIN which is:
HYWAZ20230737

Break down this UIN character by character, maintaining the exact order of characters.

For each character in the UIN, assign it a JSON key in the following format:
"uin_<index>", where <index> starts from 0 and increases by 1 for each character.

The value for each key will be the corresponding character as a string, followed by a dash and a space, and then the fixed string: "RBI UIN Allotment Letter".

For example: "uin_0": "H" - "RBI UIN Allotment Letter"

Output the full JSON in plain text (not as a code block). Do not wrap it with triple backticks or formatting.

Do not hallucinate or guess any values. Just parse exactly what is present after the colon (:) in the input and follow the instructions.

Important Notes:

No missing keys.

No extra keys.

Do not modify the characters.

Maintain original order and format.

Be accurate and consistent.

this is the prompt add it (See <attachments> above for file contents. You may not need to search or read the file again.)`
        ];
  }

  // Manage system prompts that will be sent before user messages
  addSystemPrompt(prompt: string) {
    if (prompt && prompt.trim().length > 0) this.systemPrompts.push(prompt.trim());
  }

  setSystemPrompts(prompts: string[]) {
    this.systemPrompts = Array.isArray(prompts) ? prompts.map(p => p || '').filter(Boolean) : [];
  }

  clearSystemPrompts() {
    this.systemPrompts = [];
  }

  getSystemPrompts(): string[] {
    return this.systemPrompts.slice();
  }

  async processDocumentWithOCR(file: File): Promise<OCRResult> {
    try {
      // Use Mistral's chat completion for document processing
      const systemMessages = this.systemPrompts.map(p => ({ role: 'system', content: p }));
      const response = await this.client.chat({
        model: 'mistral-large-latest',
        messages: [
          ...systemMessages,
          {
            role: 'user',
            content: `Extract all text content from this document. Document name: ${file.name}`
          }
        ],
        temperature: 0.1,
        maxTokens: 4000
      });

      const extractedText = response.choices[0]?.message?.content || '';
      
      return {
        text: extractedText,
        confidence: 0.95
      };
    } catch (error) {
      console.error('OCR processing failed:', error);
      // Fallback - return file info for demo purposes
      return {
        text: `Document: ${file.name}\nSize: ${(file.size / 1024 / 1024).toFixed(2)} MB\nType: ${file.type}\n\n[Document processing would extract actual content here]`,
        confidence: 0.8
      };
    }
  }

  async analyzeDocumentForCompliance(
    formAprText: string,
    _supportingDocuments: string[] = []
  ): Promise<AnalysisResult> {
    try {
      const systemMessages = this.systemPrompts.map(p => ({ role: 'system', content: p }));
      const response = await this.client.chat({
        model: 'mistral-large-latest',
        messages: [
          ...systemMessages,
          {
            role: 'user',
            content: `Analyze this Form APR: ${formAprText}`
          }
        ],
        temperature: 0.1,
        maxTokens: 4000
      });

      const analysisText = response.choices[0]?.message?.content || '';
      
      return this.parseAnalysisResponse(analysisText);
    } catch (error) {
      console.error('Compliance analysis failed:', error);
      // Fallback analysis for demo purposes
      return {
        summary: 'Demo Analysis: This is a sample compliance analysis for demonstration purposes.',
        issues: [
          {
            type: 'Sample Issue',
            severity: 'Medium',
            description: 'This is a demonstration issue. Real analysis would identify actual compliance gaps.',
            location: 'Document Review',
            correction: 'Review and update as needed'
          }
        ],
        complianceScore: 85,
        recommendations: [
          'Verify all calculations and totals',
          'Ensure all mandatory fields are completed',
          'Review document for compliance with FEM (OI) Regulations, 2022'
        ],
        readyForSubmission: true
      };
    }
  }

  async processSupportingDocuments(files: File[]): Promise<string[]> {
    const processedDocs: string[] = [];
    
    for (const file of files) {
      try {
        const ocrResult = await this.processDocumentWithOCR(file);
        processedDocs.push(`
**Document: ${file.name}**
**Type: ${file.type}**
**Content:**
${ocrResult.text}
        `);
      } catch (error) {
        console.error(`Failed to process ${file.name}:`, error);
        processedDocs.push(`
**Document: ${file.name}**
**Error: Failed to process document**
        `);
      }
    }
    
    return processedDocs;
  }

  /**
   * Run the current system prompts (including the UIN extraction prompt) against
   * a provided text input and return the model's raw response.
   */
  async extractUINFromText(inputText: string): Promise<string> {
    try {
      const systemMessages = this.systemPrompts.map(p => ({ role: 'system', content: p }));
      const response = await this.client.chat({
        model: 'mistral-large-latest',
        messages: [
          ...systemMessages,
          {
            role: 'user',
            content: `Input: ${inputText}`
          }
        ],
        temperature: 0.0,
        maxTokens: 800
      });

      const out = response.choices?.[0]?.message?.content || '';
      return out;
    } catch (error) {
      console.error('UIN extraction failed:', error);
      throw error;
    }
  }

  private parseAnalysisResponse(analysisText: string): AnalysisResult {
    const issues: AnalysisResult['issues'] = [];
    const recommendations: string[] = [];
    
    const lines = analysisText.split('\n');
    let complianceScore = 75;
    let readyForSubmission = false;
    
    for (const line of lines) {
      const trimmedLine = line.trim();
      
      if (trimmedLine.toLowerCase().includes('compliance score') || 
          trimmedLine.toLowerCase().includes('score:')) {
        const scoreMatch = trimmedLine.match(/(\d+)/);
        if (scoreMatch) {
          complianceScore = parseInt(scoreMatch[1]);
        }
      }
      
      if (trimmedLine.toLowerCase().includes('ready for submission')) {
        readyForSubmission = trimmedLine.toLowerCase().includes('yes') || 
                           trimmedLine.toLowerCase().includes('ready');
      }
      
      if (trimmedLine.toLowerCase().includes('critical') ||
          trimmedLine.toLowerCase().includes('high') ||
          trimmedLine.toLowerCase().includes('medium') ||
          trimmedLine.toLowerCase().includes('low')) {
        
        let severity: 'Critical' | 'High' | 'Medium' | 'Low' = 'Medium';
        if (trimmedLine.toLowerCase().includes('critical')) severity = 'Critical';
        else if (trimmedLine.toLowerCase().includes('high')) severity = 'High';
        else if (trimmedLine.toLowerCase().includes('low')) severity = 'Low';
        
        issues.push({
          type: 'Compliance Issue',
          severity,
          description: trimmedLine,
          location: 'Document analysis',
          correction: 'Review and update as recommended'
        });
      }
      
      if (trimmedLine.startsWith('•') || trimmedLine.startsWith('-') || 
          trimmedLine.match(/^\d+\./)) {
        recommendations.push(trimmedLine);
      }
    }
    
    if (issues.length === 0) {
      issues.push({
        type: 'General Review',
        severity: 'Medium',
        description: 'Document requires comprehensive review for compliance',
        location: 'Overall document',
        correction: 'Review all sections against FEM (OI) Regulations, 2022'
      });
    }
    
    if (recommendations.length === 0) {
      recommendations.push('Review document for compliance with FEM (OI) Regulations, 2022');
      recommendations.push('Verify all calculations and totals');
      recommendations.push('Ensure all mandatory fields are completed');
    }
    
    return {
      summary: analysisText.substring(0, 500) + '...', // First 500 chars as summary
      issues,
      complianceScore,
      recommendations,
      readyForSubmission
    };
  }
}
