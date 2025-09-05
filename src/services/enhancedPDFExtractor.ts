import { supabase } from '../lib/supabase';
import type { Database } from '../lib/supabase';
import * as pdfjsLib from 'pdfjs-dist';

type ExtractedData = Database['public']['Tables']['extracted_data']['Insert'];

interface ExtractionResult {
  success: boolean;
  data?: Partial<ExtractedData>;
  error?: string;
}

export class EnhancedPDFExtractor {
  // Precise regex patterns based on the actual GeM PDF format
  private static patterns = {
    // Bid Number: Extract from header "बिड संख्या/Bid Number: GEM/2025/B/6562194"
    bidNumber: /(?:बिड\s*संख्या|Bid\s*Number)[:\s]*([A-Z0-9\/]+)/i,
    
    // Date: Extract from header "दिनांक /Dated: 20-08-2025"
    bidDate: /(?:दिनांक|Dated)[:\s]*(\d{2}-\d{2}-\d{4})/i,
    
    // Closing Date: From table "बिड बंद होने की तारीख/समय /Bid End Date/Time" followed by "30-08-2025 11:00:00"
    closingDate: /(?:बिड\s*बंद\s*होने\s*की\s*तारीख|Bid\s*End\s*Date\/Time)[^\d]*(\d{2}-\d{2}-\d{4}\s*\d{2}:\d{2}:\d{2})/i,
    
    // Total Quantity: From table "कुल मात्रा/Total Quantity" followed by number
    quantity: /(?:कुल\s*मात्रा|Total\s*Quantity)[^\d]*(\d+)/i,
    
    // Department Name: Extract only English part after "Department Name"
    departmentName: /Department\s*Name[^\w]*([A-Za-z0-9\s\(\)\.,-]+?)(?=\s*[\u0900-\u097F]|\s*$)/i,
    
    // Organisation Name: Extract only English part after "Organisation Name"
    organizationName: /Organisation\s*Name[^\w]*([A-Za-z0-9\s\(\)\.,-]+?)(?=\s*[\u0900-\u097F]|\s*$)/i,
    
    // Office Name: Extract only English part after "Office Name"
    officeName: /Office\s*Name[^\w]*([A-Za-z0-9\s\(\)\.,-]+?)(?=\s*[\u0900-\u097F]|\s*$)/i,
    
    // Item Category: Extract complete English description with commas, colons, and complex formatting
    itemCategory: /Item\s*Category[^\w]*([A-Za-z0-9\s\(\)\.,:;-]+(?:\s*,\s*[A-Za-z0-9\s\(\)\.,:;-]+)*?)(?=\s*[\u0900-\u097F]|\s*$)/is,
    
    // Primary Product Category: Extract English description after "Primary product category"
    primaryProductCategory: /Primary\s*product\s*category[^\w]*([A-Za-z0-9\s\(\)\.,:;-]+?)(?=\s*[\u0900-\u097F]|\s*$)/i,
    
    // Contract Period: From "बिड पेशकश वैधता (बंद होने की तारीख से)/Bid Offer Validity (From End Date)" followed by "120 (Days)"
    contractPeriod: /(?:बिड\s*पेशकश\s*वैधता|Bid\s*Offer\s*Validity)[^\d]*(\d+\s*\([^)]+\))/i,
    
    // MSE Exemption: Extract simple value after "MSE Exemption for Years of Experience and Turnover"
    mseExemption: /एमएसएमई\s*Exemption\s*for\s*Years\s*of\s*Experience\s*and\s*Turnover[^\w]*([A-Za-z0-9\s]+?)(?=\s*[\u0900-\u097F]|\s*$)/i,
    
    // Ministry/State: Extract only English part after "Ministry/State Name"
    ministryState: /Ministry\/State\s*Name[^\w]*([A-Za-z0-9\s\(\)\.,-]+?)(?=\s*[\u0900-\u097F]|\s*$)/i,
    
    // Bid Opening Date: From table "बिड खुलने की तारीख/समय /Bid Opening Date/Time"
    bidOpeningDate: /(?:बिड\s*खुलने\s*की\s*तारीख|Bid\s*Opening\s*Date\/Time)[^\d]*(\d{2}-\d{2}-\d{4}\s*\d{2}:\d{2}:\d{2})/i,
    
    // Officer: Extract from Consignees/Reporting Officer table
    officer: /(?:Consignees?\/Reporting\s*Officer|परीक्षी\/रिपोर्टिंग\s*अधिकारी)[\s\S]*?(?:\d+\s+)?([A-Za-z\s]+?)(?=\s+\d{6})/i,
    
    // Address: Extract from table after officer name
    address: /(?:Consignees?\/Reporting\s*Officer|परीक्षी\/रिपोर्टिंग\s*अधिकारी)[\s\S]*?(?:\d+\s+)?[A-Za-z\s]+?\s+(\d{6}[,\s]*[A-Za-z0-9\s,]+?)(?=\s+\d+\s+\d+|\s*$)/i
  };

  // Configure PDF.js worker
  private static configurePDFWorker() {
    if (!pdfjsLib.GlobalWorkerOptions.workerSrc) {
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js`;
    }
  }

  static async extractTextFromPDF(file: File): Promise<string> {
    try {
      console.log('EnhancedPDFExtractor: Starting extraction for:', file.name);
      
      this.configurePDFWorker();
      
      const arrayBuffer = await file.arrayBuffer();
      console.log('EnhancedPDFExtractor: ArrayBuffer created, size:', arrayBuffer.byteLength);
      
      const loadingTask = pdfjsLib.getDocument({
        data: arrayBuffer,
        verbosity: 0,
        disableAutoFetch: true,
        disableStream: true,
        disableRange: true
      });
      
      const pdf = await loadingTask.promise;
      console.log('EnhancedPDFExtractor: PDF loaded successfully, pages:', pdf.numPages);
      
      let fullText = '';
      const maxPages = Math.min(pdf.numPages, 10); // Focus on first 10 pages where data is usually located
      
      for (let pageNum = 1; pageNum <= maxPages; pageNum++) {
        try {
          console.log(`EnhancedPDFExtractor: Processing page ${pageNum}/${maxPages}`);
          const page = await pdf.getPage(pageNum);
          const textContent = await page.getTextContent();
          
          // Enhanced text extraction with position information
          const pageText = textContent.items
            .filter((item: any) => item && typeof item === 'object' && item.str)
            .map((item: any) => {
              // Preserve spacing and structure
              return item.str;
            })
            .join(' ');
          
          if (pageText.trim()) {
            fullText += pageText + '\n';
            console.log(`EnhancedPDFExtractor: Page ${pageNum} extracted ${pageText.length} characters`);
          }
          
        } catch (pageError) {
          console.warn(`EnhancedPDFExtractor: Failed to process page ${pageNum}:`, pageError);
          continue;
        }
      }
      
      console.log('EnhancedPDFExtractor: Total extraction completed. Text length:', fullText.length);
      
      // Log a sample of the extracted text for debugging
      if (fullText.length > 0) {
        console.log('EnhancedPDFExtractor: Sample text (first 500 chars):', fullText.substring(0, 500));
      }
      
      return fullText;
      
    } catch (error: any) {
      console.error('EnhancedPDFExtractor: Extraction failed:', error);
      throw new Error(`PDF extraction failed: ${error.message}`);
    }
  }

  static extractDataFromText(text: string, fileName: string): Partial<ExtractedData> {
    console.log('EnhancedPDFExtractor: Starting data extraction from text...');
    
    const extracted: Partial<ExtractedData> = {
      file_name: fileName,
    };

    try {
      // Extract Bid Number
      const bidNumberMatch = text.match(this.patterns.bidNumber);
      if (bidNumberMatch) {
        extracted.bid_number = bidNumberMatch[1].trim();
        console.log('EnhancedPDFExtractor: Bid Number found:', extracted.bid_number);
      } else {
        console.log('EnhancedPDFExtractor: Bid Number not found');
      }

      // Extract Bid Date
      const bidDateMatch = text.match(this.patterns.bidDate);
      if (bidDateMatch) {
        extracted.bid_date = this.parseDate(bidDateMatch[1]);
        console.log('EnhancedPDFExtractor: Bid Date found:', extracted.bid_date);
      } else {
        console.log('EnhancedPDFExtractor: Bid Date not found');
      }

      // Extract Closing Date
      const closingDateMatch = text.match(this.patterns.closingDate);
      if (closingDateMatch) {
        extracted.closing_date = this.parseDateTime(closingDateMatch[1]);
        console.log('EnhancedPDFExtractor: Closing Date found:', extracted.closing_date);
      } else {
        console.log('EnhancedPDFExtractor: Closing Date not found');
      }

      // Extract Quantity
      const quantityMatch = text.match(this.patterns.quantity);
      if (quantityMatch) {
        extracted.quantity = quantityMatch[1].trim();
        console.log('EnhancedPDFExtractor: Quantity found:', extracted.quantity);
      } else {
        console.log('EnhancedPDFExtractor: Quantity not found');
      }

      // Extract Department Name
      const deptMatch = text.match(this.patterns.departmentName);
      if (deptMatch) {
        extracted.department_name = this.cleanExtractedText(deptMatch[1]);
        console.log('EnhancedPDFExtractor: Department Name found:', extracted.department_name);
      } else {
        console.log('EnhancedPDFExtractor: Department Name not found');
      }

      // Extract Organization Name
      const orgMatch = text.match(this.patterns.organizationName);
      if (orgMatch) {
        extracted.organization_name = this.cleanExtractedText(orgMatch[1]);
        console.log('EnhancedPDFExtractor: Organization Name found:', extracted.organization_name);
      } else {
        console.log('EnhancedPDFExtractor: Organization Name not found');
      }

      // Extract Office Name
      const officeMatch = text.match(this.patterns.officeName);
      if (officeMatch) {
        extracted.office_name = this.cleanExtractedText(officeMatch[1]);
        console.log('EnhancedPDFExtractor: Office Name found:', extracted.office_name);
      } else {
        console.log('EnhancedPDFExtractor: Office Name not found');
      }

      // Extract Item Category
      const itemMatch = text.match(this.patterns.itemCategory);
      if (itemMatch) {
        extracted.item_category = this.cleanExtractedText(itemMatch[1]);
        console.log('EnhancedPDFExtractor: Item Category found:', extracted.item_category);
      } else {
        console.log('EnhancedPDFExtractor: Item Category not found');
      }

      // Extract Contract Period
      const contractMatch = text.match(this.patterns.contractPeriod);
      if (contractMatch) {
        extracted.contract_period = contractMatch[1].trim();
        console.log('EnhancedPDFExtractor: Contract Period found:', extracted.contract_period);
      } else {
        console.log('EnhancedPDFExtractor: Contract Period not found');
      }

      // Extract MSE Exemption
      const mseMatch = text.match(this.patterns.mseExemption);
      if (mseMatch) {
        extracted.mse_exemption = this.cleanExtractedText(mseMatch[1]);
        console.log('EnhancedPDFExtractor: MSE Exemption found:', extracted.mse_exemption);
      } else {
        console.log('EnhancedPDFExtractor: MSE Exemption not found');
      }

      // Extract Primary Product Category
      const primaryProductMatch = text.match(this.patterns.primaryProductCategory);
      if (primaryProductMatch) {
        extracted.primary_product_category = this.cleanExtractedText(primaryProductMatch[1]);
        console.log('EnhancedPDFExtractor: Primary Product Category found:', extracted.primary_product_category);
      } else {
        console.log('EnhancedPDFExtractor: Primary Product Category not found');
      }

      // Extract Officer
      const officerMatch = text.match(this.patterns.officer);
      if (officerMatch) {
        extracted.officer = this.cleanExtractedText(officerMatch[1]);
        console.log('EnhancedPDFExtractor: Officer found:', extracted.officer);
      } else {
        console.log('EnhancedPDFExtractor: Officer not found');
      }

      // Extract Address
      const addressMatch = text.match(this.patterns.address);
      if (addressMatch) {
        extracted.address = this.cleanExtractedText(addressMatch[1]);
        console.log('EnhancedPDFExtractor: Address found:', extracted.address);
      } else {
        console.log('EnhancedPDFExtractor: Address not found');
      }

      // Additional fields that might be useful
      const ministryMatch = text.match(this.patterns.ministryState);
      if (ministryMatch) {
        extracted.state = this.cleanExtractedText(ministryMatch[1]);
        console.log('EnhancedPDFExtractor: Ministry/State found:', extracted.state);
      }

      // Set fields not expected in this document type to null
      extracted.company_1 = null;
      extracted.dealer_company = null;
      extracted.if_dq = null;
      extracted.l1_price = null;
      
      console.log('EnhancedPDFExtractor: Data extraction completed');
      return extracted;
      
    } catch (error) {
      console.error('EnhancedPDFExtractor: Error extracting data from text:', error);
      return extracted;
    }
  }

  private static cleanExtractedText(text: string): string {
    return text
      .replace(/["""'']/g, '') // Remove quotes
      .replace(/[\u0900-\u097F]/g, '') // Remove Devanagari (Hindi) characters
      .replace(/[/]+$/, '') // Remove trailing slashes
      .replace(/\s+/g, ' ') // Normalize whitespace
      .trim();
  }

  private static parseDate(dateStr: string): string | null {
    if (!dateStr) return null;
    try {
      // Handle DD-MM-YYYY format
      const parts = dateStr.split('-');
      if (parts.length === 3) {
        const day = parts[0].padStart(2, '0');
        const month = parts[1].padStart(2, '0');
        const year = parts[2];
        return `${year}-${month}-${day}`;
      }
      return dateStr;
    } catch (error) {
      console.error('EnhancedPDFExtractor: Error parsing date:', dateStr, error);
      return dateStr;
    }
  }

  private static parseDateTime(dateTimeStr: string): string | null {
    if (!dateTimeStr) return null;
    try {
      // Handle DD-MM-YYYY HH:MM:SS format
      const parts = dateTimeStr.split(' ');
      if (parts.length >= 2) {
        const datePart = parts[0];
        const timePart = parts[1];
        const dateFormatted = this.parseDate(datePart);
        if (dateFormatted) {
          return `${dateFormatted} ${timePart}`;
        }
      }
      return dateTimeStr;
    } catch (error) {
      console.error('EnhancedPDFExtractor: Error parsing datetime:', dateTimeStr, error);
      return dateTimeStr;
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
      console.error('EnhancedPDFExtractor: Error saving extracted data:', error);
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
      console.error('EnhancedPDFExtractor: Error processing file:', error);
      return {
        success: false,
        error: error.message || 'Unknown error occurred during file processing'
      };
    }
  }
}
