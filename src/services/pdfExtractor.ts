import { supabase } from '../lib/supabase';
import type { Database } from '../lib/supabase';
import * as pdfjsLib from 'pdfjs-dist';

// Configure PDF.js worker immediately when module loads
const configurePDFWorker = () => {
  try {
    // Try to use the bundled worker first
    pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js`;
  } catch (error) {
    console.warn('Failed to configure PDF worker:', error);
  }
};

// Initialize worker configuration
configurePDFWorker();

type ExtractedData = Database['public']['Tables']['extracted_data']['Insert'];

interface ExtractionResult {
  success: boolean;
  data?: Partial<ExtractedData>;
  error?: string;
}

export class PDFExtractor {
  // Enhanced and new regex patterns for better data extraction
  private static patterns = {
    bidNumber: /(?:bid\s*(?:no|number|संख्या)[:\s]*|Bid Number:)\s*([a-zA-Z0-9\-\/]+)/i,
    quantity: /(?:Total Quantity|कुल मात्रा\/Total Quantity)[\s",:]*(\d+)/i,
    dates: /(\d{1,2}[-\/]\d{1,2}[-\/]\d{2,4}(?:\s\d{2}:\d{2}:\d{2})?|\d{2,4}[-\/]\d{1,2}[-\/]\d{1,2}(?:\s\d{2}:\d{2}:\d{2})?)/g,
    email: /([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g,
    phone: /(\+?\d{1,3}[-\.\s]?\(?\d{3,4}\)?[-\.\s]?\d{3,4}[-\.\s]?\d{4,6})/g,
    mseExemption: /(?:MSE Exemption for Years of Experience and Turnover|एमएसएमई\s*छूट)[:\s]*([^\n\r]{1,50})/i,
    primaryProductCategory: /(?:Primary\s*product\s*category|प्राथमिक\s*उत्पाद\s*श्रेणी)[:\s]*([^\n\r]{1,200})/i,
    officerFromTable: /(?:परीक्षी\/रिपोर्टिंग\s*अधिकारी|Consignee.*?Officer|Officer)[^\n]*?(?:\n|\s)+(?:\d+\s+)?([A-Za-z][A-Za-z\s\.]+?)(?=\s*\d{6}|\s+\d{6})/i,
    addressFromTable: /(\d{6}[,\s]*[^0-9\n]+(?:Plant|Store|Office|Building|Steel|CPP|NSPCL|Vydyuthibhavanam|Substation)[^0-9\n]*(?:Odisha|Delhi|Kerala|Thiruvananthapuram|Kannur|Kalamassery|[A-Za-z\s]+))/i,
    website: /((?:https?:\/\/)?(?:www\.)?[a-zA-Z0-9-]+\.[a-zA-Z]{2,}(?:\/[^\s]*)?)/ig,
    contractPeriod: /bid\s+offer\s+validity[^)]+\)\s*([\d]+\s*\(?days\)?)/i,
    // Pattern to capture the entire block of consignee details
    consigneeBlock: /Consignees\/Reporting Officer and Quantity([\s\S]*?)(?=Split Air Conditioner|Buyer added Bid Specific|Special terms and conditions)/i,
    state: /Ministry\/State Name\s*"?\s*,\s*"?\s*([A-Za-z\s]+)/i,
  };

  static async extractTextFromPDF(file: File): Promise<string> {
    try {
      console.log('Starting PDF text extraction for file:', file.name);
      console.log('File size:', file.size, 'bytes');
      console.log('File type:', file.type);
      
      console.log('Step 1: Converting file to ArrayBuffer...');
      const arrayBuffer = await file.arrayBuffer();
      console.log('Step 1: Success. ArrayBuffer created. Size:', arrayBuffer.byteLength);
      
      // Simplified PDF loading configuration to avoid compatibility issues
      console.log('Step 2: Creating PDF loading task...');
      const loadingTask = pdfjsLib.getDocument({ 
        data: arrayBuffer,
        verbosity: 1 // Increase verbosity for debugging
      });
      
      console.log('Step 2: Loading PDF document...');
      const pdf = await loadingTask.promise;
      console.log('Step 2: Success. PDF document loaded. Pages:', pdf.numPages);
      
      let fullText = '';
      
      console.log('Step 3: Iterating through pages to extract text...');
      for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
        try {
          const page = await pdf.getPage(pageNum);
          const textContent = await page.getTextContent();
          const pageText = textContent.items
            .map((item: any) => {
              if (typeof item === 'object' && item.str) {
                return item.str;
              }
              return '';
            })
            .filter(text => text.trim().length > 0)
            .join(' ');
          
          if (pageText.trim()) {
            fullText += pageText + '\n';
          }
        } catch (pageError) {
          console.warn(`Could not extract text from page ${pageNum}.`, pageError);
          // Continue with other pages even if one fails
        }
      }
      
      console.log('Step 3: Finished text extraction. Total length:', fullText.length);
      
      if (!fullText.trim()) {
        console.warn('Extraction complete, but no text content was found in the PDF.');
        return '';
      }
      
      return fullText;
    } catch (error: any) {
      console.error('A critical error occurred during the PDF extraction process. See details below.');
      console.error('Error message:', error.message);
      console.error('Error name:', error.name);
      console.error('Error stack:', error.stack);
      console.error('File details:', {
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type,
      });
      console.error('Full error object:', error);
      
      // Try fallback method for any error, not just version mismatch
      console.log('Attempting fallback PDF extraction method...');
      try {
        return await PDFExtractor.fallbackPDFExtraction(file);
      } catch (fallbackError) {
        console.error('Fallback method also failed:', fallbackError);
        // Try the alternative library approach
        console.log('Attempting alternative PDF extraction using pdf-parse...');
        return await PDFExtractor.alternativePDFExtraction(file);
      }
    }
  }

  // Fallback PDF extraction method using a different approach
  static async fallbackPDFExtraction(file: File): Promise<string> {
    try {
      console.log('Using fallback PDF extraction method...');
      
      // Reset worker configuration for fallback
      pdfjsLib.GlobalWorkerOptions.workerSrc = `//mozilla.github.io/pdf.js/build/pdf.worker.js`;
      
      const arrayBuffer = await file.arrayBuffer();
      const loadingTask = pdfjsLib.getDocument({ 
        data: arrayBuffer,
        verbosity: 0
      });
      
      const pdf = await loadingTask.promise;
      let fullText = '';
      
      for (let pageNum = 1; pageNum <= Math.min(pdf.numPages, 50); pageNum++) {
        try {
          const page = await pdf.getPage(pageNum);
          const textContent = await page.getTextContent();
          const pageText = textContent.items
            .map((item: any) => item.str || '')
            .join(' ');
          fullText += pageText + '\n';
        } catch (pageError) {
          console.warn(`Fallback: Could not extract text from page ${pageNum}`);
        }
      }
      
      console.log('Fallback extraction completed. Text length:', fullText.length);
      return fullText;
    } catch (fallbackError) {
      console.error('Fallback PDF extraction also failed:', fallbackError);
      return '';
    }
  }

  // Alternative PDF extraction using simplified approach
  static async alternativePDFExtraction(file: File): Promise<string> {
    try {
      console.log('Using alternative PDF extraction approach...');
      
      // Try with a completely different worker configuration
      return await PDFExtractor.minimalPDFExtraction(file);
    } catch (alternativeError) {
      console.error('Alternative PDF extraction failed:', alternativeError);
      return '';
    }
  }

  // Minimal PDF extraction with basic configuration
  static async minimalPDFExtraction(file: File): Promise<string> {
    try {
      console.log('Using minimal PDF extraction as final attempt...');
      
      // Use a completely different worker source
      pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.worker.min.js';
      
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({
        data: arrayBuffer,
        verbosity: 0,
        disableAutoFetch: true,
        disableStream: true,
        disableRange: true
      }).promise;
      
      let text = '';
      const maxPages = Math.min(pdf.numPages, 20); // Limit pages for performance
      
      for (let i = 1; i <= maxPages; i++) {
        try {
          const page = await pdf.getPage(i);
          const content = await page.getTextContent();
          const pageText = content.items.map((item: any) => item.str).join(' ');
          text += pageText + '\n';
        } catch (pageError) {
          console.warn(`Minimal extraction: Failed on page ${i}`);
        }
      }
      
      console.log('Minimal extraction completed. Text length:', text.length);
      return text;
    } catch (minimalError) {
      console.error('All PDF extraction methods failed:', minimalError);
      return '';
    }
  }

  static extractDataFromText(text: string, fileName: string): Partial<ExtractedData> {
    const extracted: Partial<ExtractedData> = {
      file_name: fileName,
    };

    try {
      extracted.bid_number = text.match(this.patterns.bidNumber)?.[1].trim() || null;
      extracted.quantity = text.match(this.patterns.quantity)?.[1].trim() || null;

      const dates = text.match(this.patterns.dates) || [];
      if (dates.length > 0) {
        extracted.bid_date = this.parseDate(dates[0]);
      }
      if (dates.length > 1) {
          // Typically the end date is the first one in the details table
          const endDateMatch = text.match(/Bid End Date\/Time\s*("?,?)\s*([^"\n]+)/i);
          if (endDateMatch) {
              extracted.closing_date = this.parseDate(endDateMatch[2].trim());
          } else {
              extracted.closing_date = this.parseDate(dates[1]);
          }
      }

      // Text fields using keywords
      extracted.department_name = this.extractFieldByKeywords(text, ['Department Name', 'विभाग का नाम']);
      extracted.organization_name = this.extractFieldByKeywords(text, ['Organisation Name', 'संगठन का नाम']);
      extracted.office_name = this.extractFieldByKeywords(text, ['Office Name', 'कार्यालय का नाम']);
      extracted.item_category = this.extractFieldByKeywords(text, ['Item Category', 'वस्तु श्रेणी']);
      
      const contractPeriodMatch = text.match(this.patterns.contractPeriod);
      if (contractPeriodMatch) {
        extracted.contract_period = contractPeriodMatch[1].trim();
      } else {
        extracted.contract_period = this.extractFieldByKeywords(text, ['contract period', 'duration']);
      }

      const mseMatch = text.match(this.patterns.mseExemption);
      if (mseMatch) {
          extracted.mse_exemption = mseMatch[1].trim();
      } else {
          extracted.mse_exemption = this.extractFieldByKeywords(text, ['MSE Exemption']);
      }
      
      extracted.primary_product_category = this.extractFieldByKeywords(text, ['Primary product category', 'प्राथमिक उत्पाद श्रेणी']);

      // --- Enhanced Consignee Extraction ---
      const consigneeBlockMatch = text.match(this.patterns.consigneeBlock);
      if (consigneeBlockMatch) {
          const consigneeText = consigneeBlockMatch[1];
          const officers: string[] = [];
          const addresses: string[] = [];
          const cities: string[] = [];
          
          const consigneePattern = /\d+\s*("?,?)\s*([A-Za-z\s\.]+?)\s*("?,?)\s*(\d{6}[^\n]+?)(?=\s*\d+\s*\d+|\s*$)/gi;
          
          let match;
          while ((match = consigneePattern.exec(consigneeText)) !== null) {
              const officerName = match[2].replace(/[",]/g, '').trim();
              const fullAddress = match[4].replace(/[",]/g, '').trim();
              
              if (officerName) officers.push(officerName);
              if (fullAddress) addresses.push(fullAddress);
              
              const cityMatch = fullAddress.match(/Thiruvananthapuram|Kannur|Kalamassery/i);
              if (cityMatch) cities.push(cityMatch[0]);
          }

          if (officers.length > 0) extracted.officer = officers.join('; ');
          if (addresses.length > 0) extracted.address = addresses.join('; ');
          if (cities.length > 0) extracted.city = [...new Set(cities)].join(', ');

      } else {
          // Fallback to simpler regex if block matching fails
          extracted.officer = this.extractFieldByKeywords(text, ['officer', 'reporting officer']);
          extracted.address = this.extractFieldByKeywords(text, ['address', 'पता']);
          extracted.city = this.extractFieldByKeywords(text, ['city', 'शहर']);
      }
      
      const stateMatch = text.match(this.patterns.state);
        if(stateMatch){
            extracted.state = stateMatch[1].trim();
        } else {
            extracted.state = this.extractFieldByKeywords(text, ['state', 'region', 'राज्य']);
        }

      // --- New Fields Extraction ---
      extracted.scope_of_work = this.extractFieldByKeywords(text, ['Scope of supply', 'Scope of Work']);
      extracted.website = text.match(this.patterns.website)?.join(', ') || null;
      extracted.model_number = this.extractFieldByKeywords(text, ['model', 'part number']);
      extracted.supply_installation = this.extractFieldByKeywords(text, ['Supply Installation', 'Installation Commissioning and Testing']);
      extracted.bidding_remark = this.extractFieldByKeywords(text, ['Bidding Remark', 'Disclaimer']);
      extracted.additional_requirement = this.extractFieldByKeywords(text, ['Additional Specification Parameters', 'Buyer Added Bid Specific ATC']);

      // Fields not expected in this document type
      extracted.company_1 = null;
      extracted.dealer_company = null;
      extracted.if_dq = null;
      extracted.l1_price = null;
      
      return extracted;
    } catch (error) {
      console.error('Error extracting data from text:', error);
      return extracted; // Return whatever was extracted before the error
    }
  }

  private static extractFieldByKeywords(text: string, keywords: string[]): string | null {
    for (const keyword of keywords) {
      const regex = new RegExp(`${keyword}[\\s"/,:]*([^\\n\\r]{5,200})`, 'i');
      const match = text.match(regex);
      if (match) {
        // Clean up common artifacts from table extraction
        return match[1].replace(/"/g, '').replace(/,/g, '').trim();
      }
    }
    return null;
  }

  private static parseDate(dateStr: string): string | null {
    if (!dateStr) return null;
    try {
        const dateTimeParts = dateStr.trim().split(' ');
        const datePart = dateTimeParts[0];
        const parts = datePart.split(/[-\/]/);
        
        if (parts.length === 3) {
            let day, month, year;
            
            if (parts[2].length === 4) { // DD-MM-YYYY
                day = parts[0].padStart(2, '0');
                month = parts[1].padStart(2, '0');
                year = parts[2];
            } else if (parts[0].length === 4) { // YYYY-MM-DD
                year = parts[0];
                month = parts[1].padStart(2, '0');
                day = parts[2].padStart(2, '0');
            } else { // Fallback for DD-MM-YY
                day = parts[0].padStart(2, '0');
                month = parts[1].padStart(2, '0');
                year = `20${parts[2]}`;
            }
            
            const formattedDate = `${year}-${month}-${day}`;
            // Append time if it exists and looks valid
            if (dateTimeParts.length > 1 && /\d{2}:\d{2}:\d{2}/.test(dateTimeParts[1])) {
                return `${formattedDate} ${dateTimeParts[1]}`;
            }
            return formattedDate;
        }
        return dateStr; // Return original if parsing fails
    } catch (error) {
        console.error('Error parsing date:', dateStr, error);
        return dateStr; // Return original on error
    }
  }

  static async saveExtractedData(data: Partial<ExtractedData>, userId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('extracted_data')
        .insert({
          ...data,
          user_id: userId,
          processing_status: 'completed'
        });

      if (error) throw error;
    } catch (error) {
      console.error('Error saving extracted data:', error);
      throw new Error('Failed to save extracted data');
    }
  }

  static async processFile(file: File, userId: string): Promise<ExtractionResult> {
    try {
      if (!file.type.includes('pdf')) {
        return { success: false, error: 'Please upload a PDF file' };
      }
      if (file.size > 10 * 1024 * 1024) {
        return { success: false, error: 'File size too large. Please upload a file smaller than 10MB' };
      }
      
      const text = await this.extractTextFromPDF(file);
      if (!text) {
          return { success: false, error: 'Failed to extract text from PDF.' };
      }

      const extractedData = this.extractDataFromText(text, file.name);
      extractedData.raw_text = text;
      
      await this.saveExtractedData(extractedData, userId);
      
      return {
        success: true,
        data: extractedData
      };
    } catch (error: any) {
      console.error('Error processing file:', error);
      return {
        success: false,
        error: error.message || 'Unknown error occurred during file processing'
      };
    }
  }
}

