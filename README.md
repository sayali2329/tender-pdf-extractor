# GEM PDF Extractor

A modern React TypeScript application for extracting structured data from government tender and bidding PDF documents. Built with Vite, Supabase, and Tailwind CSS.

## Features

- 🔐 **Authentication**: Secure user authentication with Supabase
- 📄 **PDF Processing**: Extract text and structured data from PDF documents
- 📊 **Dashboard**: View and manage extracted data with search and filtering
- 🎨 **Modern UI**: Beautiful, responsive interface built with Tailwind CSS
- 🔍 **Data Extraction**: Intelligent extraction of:
  - Bid numbers and quantities
  - Dates (bid date, closing date)
  - Financial information (prices, EMD amounts)
  - Organization details
  - Technical specifications
  - And much more...

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite
- **Styling**: Tailwind CSS
- **Backend**: Supabase (Auth + Database)
- **PDF Processing**: PDF.js
- **Icons**: Lucide React
- **Forms**: React Hook Form with Yup validation
- **Notifications**: React Hot Toast

## Prerequisites

- Node.js 18+ and npm
- A Supabase account and project

## Setup Instructions

### 1. Clone and Install Dependencies

```bash
# Install dependencies
npm install
```

### 2. Supabase Setup

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to Settings > API to get your project URL and anon key
3. Run the database migration:
   ```bash
   # If you have Supabase CLI installed
   supabase db push

   # Or manually run the SQL from supabase/migrations/20250904071228_mellow_mode.sql
   # in your Supabase SQL editor
   ```

### 3. Environment Configuration

1. Copy the environment template:
   ```bash
   cp .env.example .env
   ```

2. Update `.env` with your Supabase credentials:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

### 4. Run the Application

```bash
# Development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Project Structure

```
src/
├── components/
│   ├── Auth/           # Authentication components
│   ├── Dashboard/      # Dashboard and data management
│   ├── Layout/         # Layout components
│   └── PDFUpload/      # PDF upload and processing
├── hooks/
│   └── useAuth.ts      # Authentication hook
├── lib/
│   └── supabase.ts     # Supabase client and types
├── services/
│   └── pdfExtractor.ts # PDF processing service
├── App.tsx             # Main application component
├── main.tsx           # Application entry point
└── index.css          # Global styles
```

## Database Schema

The application uses a single `extracted_data` table with the following key fields:

- **File Information**: `file_name`, `raw_text`
- **Bid Details**: `bid_number`, `quantity`, `bid_date`, `closing_date`
- **Organization**: `department_name`, `organization_name`, `office_name`
- **Financial**: `vendor_price`, `bidding_price`, `emd_amount`, `epbg_percentage`
- **Technical**: `item_category`, `model_number`, `scope_of_work`
- **Contact**: `officer`, `address`, `city`, `state`, `website`
- **Status**: `processing_status`, `extracted_at`, `error_message`

## Usage

1. **Sign Up/Login**: Create an account or sign in with existing credentials
2. **Upload PDF**: Click "Upload New PDF" and select your tender document
3. **Processing**: The system will automatically extract structured data
4. **Review Data**: View extracted information in the dashboard
5. **Search & Filter**: Use the search and filter options to find specific records

## Data Extraction Capabilities

The system can extract various types of information from tender PDFs:

- **Identifiers**: Bid numbers, tender IDs
- **Quantities**: Item quantities and units
- **Dates**: Bid submission dates, closing dates
- **Financial Data**: Prices, EMD amounts, EPBG percentages
- **Organization Info**: Department names, office addresses
- **Technical Specs**: Item categories, model numbers
- **Requirements**: MSE exemptions, MII compliance

## Development

### Adding New Extraction Patterns

To add new data extraction patterns, modify `src/services/pdfExtractor.ts`:

1. Add new regex patterns to the `patterns` object
2. Update the extraction logic in `extractDataFromText`
3. Ensure the database schema supports the new fields

### Customizing the UI

The application uses Tailwind CSS for styling. Key files:
- `tailwind.config.js` - Tailwind configuration
- `src/index.css` - Global styles
- Component files - Individual component styles

## Troubleshooting

### Common Issues

1. **Supabase Connection Error**
   - Verify your environment variables are correct
   - Check that your Supabase project is active

2. **PDF Processing Fails**
   - Ensure the PDF is not password-protected
   - Check browser console for detailed error messages

3. **Build Errors**
   - Run `npm install` to ensure all dependencies are installed
   - Check for TypeScript errors with `npm run lint`

### Environment Variables

Make sure these environment variables are set:
- `VITE_SUPABASE_URL`: Your Supabase project URL
- `VITE_SUPABASE_ANON_KEY`: Your Supabase anonymous key

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.
