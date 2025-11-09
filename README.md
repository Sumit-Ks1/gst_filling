# GST Smart Report Generator

A full-stack web application for processing multi-platform sales files (Amazon, Meesho, Flipkart) and generating GST-ready reports.

## Features

- **Multi-Platform Support**: Upload CSV/Excel files from Amazon, Meesho, or Flipkart
- **Smart GST Calculation**: Auto-applies CGST+SGST for intra-state (Uttar Pradesh), IGST for inter-state transactions
- **Intelligent Filtering**: 
  - Includes only "Shipment" transactions
  - Excludes refunded invoices automatically
- **Customizable Output**: Select which columns to include in your report
- **Multiple Export Formats**: Download as JSON, CSV, or Excel
- **Professional Dark Theme**: Gold and brown accent colors for a premium look
- **Real-time Processing**: Fast, client-side data processing

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager

### Installation

1. Install dependencies:

```bash
npm install
```

2. Run the development server:

```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

### Building for Production

```bash
npm run build
npm start
```

## Usage

1. **Upload Files**: Drag and drop or select CSV/Excel files containing sales data
2. **Select Columns**: Choose which data columns to include in the output
3. **Choose Format**: Select JSON, CSV, or Excel export format
4. **Process Data**: Click the "Process Data" button
5. **Download Report**: Download your GST-ready report

## Tech Stack

- **Frontend**: Next.js 14, React, TypeScript
- **Styling**: TailwindCSS with custom dark theme
- **State Management**: Zustand
- **File Parsing**: PapaParse (CSV), xlsx (Excel)
- **Icons**: Lucide React

## Project Structure

```
gstFilling/
├── app/
│   ├── layout.tsx          # Root layout with metadata
│   ├── page.tsx             # Main application page
│   └── globals.css          # Global styles
├── components/
│   ├── FileUpload.tsx       # File upload component
│   ├── FileList.tsx         # Uploaded files list
│   ├── ColumnSelector.tsx   # Column selection UI
│   ├── FormatSelector.tsx   # Export format selector
│   ├── ProcessButton.tsx    # Process data button
│   └── ResultsTable.tsx     # Results table with pagination
├── lib/
│   ├── types.ts             # TypeScript types
│   ├── utils.ts             # Utility functions
│   ├── fileParser.ts        # File parsing logic
│   ├── gstProcessor.ts      # GST calculation logic
│   ├── exportUtils.ts       # Export utilities
│   └── store.ts             # Zustand store
└── package.json
```

## GST Rules

- **Home State**: Uttar Pradesh
- **Intra-State**: CGST + SGST applied
- **Inter-State**: IGST applied
- **Transaction Filtering**: Only "Shipment" type, excludes refunds

## License

MIT

## Support

For issues or questions, please open an issue on GitHub.
