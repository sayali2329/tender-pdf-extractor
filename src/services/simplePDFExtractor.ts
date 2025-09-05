import { supabase } from '../lib/supabase';
import type { Database } from '../lib/supabase';

type ExtractedData = Database['public']['Tables']['extracted_data']['Insert'];

interface ExtractionResult {
  success: boolean;
  data?: Partial<ExtractedData>;
  error?: string;
}

export class SimplePDFExtractor {
  // Enhanced regex patterns for better data extraction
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
    consigneeBlock: /Consignees\/Reporting Officer and Quantity([\s\S]*?)(?=Split Air Conditioner|Buyer added Bid Specific|Special terms and conditions)/i,
    state: /Ministry\/State Name\s*"?\s*,\s*"?\s*([A-Za-z\s]+)/i,
  };

  // Simple PDF extraction using FileReader and basic text extraction
  static async extractTextFromPDF(file: File): Promise<string> {
    try {
      console.log('SimplePDFExtractor: Starting extraction for:', file.name);
      
      // Try using PDF.js with minimal configuration
      const pdfjsLib = await import('pdfjs-dist');
      
      // Set worker to a reliable CDN source
      pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
      
      const arrayBuffer = await file.arrayBuffer();
      console.log('SimplePDFExtractor: ArrayBuffer created, size:', arrayBuffer.byteLength);
      
      // Use the most basic configuration possible
      const loadingTask = pdfjsLib.getDocument({
        data: arrayBuffer,
        verbosity: 0,
        disableAutoFetch: true,
        disableStream: true,
        disableRange: true,
        stopAtErrors: false
      });
      
      const pdf = await loadingTask.promise;
      console.log('SimplePDFExtractor: PDF loaded successfully, pages:', pdf.numPages);
      
      let fullText = '';
      const maxPages = Math.min(pdf.numPages, 30); // Limit to first 30 pages
      
      for (let pageNum = 1; pageNum <= maxPages; pageNum++) {
        try {
          console.log(`SimplePDFExtractor: Processing page ${pageNum}/${maxPages}`);
          const page = await pdf.getPage(pageNum);
          const textContent = await page.getTextContent();
          
          const pageText = textContent.items
            .filter((item: any) => item && typeof item === 'object' && item.str)
            .map((item: any) => item.str)
            .join(' ');
          
          if (pageText.trim()) {
            fullText += pageText + '\n';
          }
          
          // Add a small delay to prevent overwhelming the browser
          if (pageNum % 5 === 0) {
            await new Promise(resolve => setTimeout(resolve, 10));
          }
        } catch (pageError) {
          console.warn(`SimplePDFExtractor: Failed to process page ${pageNum}:`, pageError);
          continue; // Skip this page and continue with others
        }
      }
      
      console.log('SimplePDFExtractor: Extraction completed. Total text length:', fullText.length);
      return fullText;
      
    } catch (error: any) {
      console.error('SimplePDFExtractor: Extraction failed:', error);
      
      // Final fallback - try to read as text if possible
      try {
        console.log('SimplePDFExtractor: Attempting text fallback...');
        return await this.textFallback(file);
      } catch (fallbackError) {
        console.error('SimplePDFExtractor: All methods failed:', fallbackError);
        throw new Error(`PDF extraction failed: ${error.message}`);
      }
    }
  }

  // Fallback method for text extraction
  private static async textFallback(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (event) => {
        try {
          const text = event.target?.result as string;
          // Try to extract any readable text
          const cleanText = text.replace(/[^\x20-\x7E\u00A0-\u024F\u1E00-\u1EFF]/g, ' ')
                               .replace(/\s+/g, ' ')
                               .trim();
          resolve(cleanText);
        } catch (error) {
          reject(error);
        }
      };
      
      reader.onerror = () => reject(new Error('FileReader failed'));
      reader.readAsText(file);
    });
  }

  static extractDataFromText(text: string, fileName: string): Partial<ExtractedData> {
    const extracted: Partial<ExtractedData> = {
      file_name: fileName,
    };

    try {
      extracted.bid_number = text.match(this.patterns.bidNumber)?.[1].trim() || null;
      extracted.quantity = text.match(this.patterns.quantity)?.[1].trim() || null;

      const dates = text.match(this.patterns.dates) || [];
      if (dates.length > 0 && dates[0]) {
        extracted.bid_date = this.parseDate(dates[0]);
      }
      if (dates.length > 1) {
        const endDateMatch = text.match(/Bid End Date\/Time\s*("?,?)\s*([^"\n]+)/i);
        if (endDateMatch && endDateMatch[2]) {
          extracted.closing_date = this.parseDate(endDateMatch[2].trim());
        } else if (dates[1]) {
          extracted.closing_date = this.parseDate(dates[1]);
        }
      }

      // Extract other fields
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

      // Enhanced Consignee Extraction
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
        extracted.officer = this.extractFieldByKeywords(text, ['officer', 'reporting officer']);
        extracted.address = this.extractFieldByKeywords(text, ['address', 'पता']);
        extracted.city = this.extractFieldByKeywords(text, ['city', 'शहर']);
      }
      
      const stateMatch = text.match(this.patterns.state);
      if (stateMatch) {
        extracted.state = stateMatch[1].trim();
      } else {
        extracted.state = this.extractFieldByKeywords(text, ['state', 'region', 'राज्य']);
      }

      // Additional fields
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
      return extracted;
    }
  }

  private static extractFieldByKeywords(text: string, keywords: string[]): string | null {
    for (const keyword of keywords) {
      const regex = new RegExp(`${keyword}[\\s"/,:]*([^\\n\\r]{5,200})`, 'i');
      const match = text.match(regex);
      if (match) {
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
        if (dateTimeParts.length > 1 && /\d{2}:\d{2}:\d{2}/.test(dateTimeParts[1])) {
          return `${formattedDate} ${dateTimeParts[1]}`;
        }
        return formattedDate;
      }
      return dateStr;
    } catch (error) {
      console.error('Error parsing date:', dateStr, error);
      return dateStr;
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
      if (!text || text.trim().length < 50) {
        return { success: false, error: 'Failed to extract meaningful text from PDF. The file might be corrupted or contain only images.' };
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
