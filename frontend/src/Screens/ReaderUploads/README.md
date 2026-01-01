# Reader My Uploads Feature

## Overview
This feature allows readers to upload their own books (EPUB or PDF) to the platform for personal use. If a book is not available on the platform (whether paid or free), readers can externally upload their own copies and take advantage of the app's reading features.

## Features Implemented

### Frontend Components

#### 1. MyUploadsReader Screen (`src/Screens/ReaderUploads/MyUploadsReader.tsx`)
- Displays all books uploaded by the reader
- Search functionality to filter uploaded books
- "+" button in the top right to add new books
- Each book card shows:
  - Book cover image
  - Title
  - Author name
  - Number of pages
  - Eye icon to start reading
- Tap on a book to open it in the reading screen
- Empty state when no books are uploaded
- Loading state while fetching books

#### 2. UploadBookReader Screen (`src/Screens/ReaderUploads/UploadBookReader.tsx`)
- Form to upload a new book with the following fields:
  - **Book Cover**: Optional image picker
  - **Book Title**: Required text input
  - **Author Name**: Required text input
  - **Pages**: Optional number input
  - **Publisher**: Optional text input
  - **Language**: Optional text input
  - **Description**: Optional multiline text input
  - **Manuscript File**: Required (EPUB or PDF)
- Validation before submission
- Upload progress indication
- Success/error alerts
- Returns to My Uploads list after successful upload

### Backend Implementation

#### 1. Database Changes
- Added `is_reader_upload` field to the `books` table to distinguish reader uploads from author publications
- Migration file: `backend/migrations/add_reader_upload_field.sql`

#### 2. API Endpoints
- **GET** `/api/books/my-reader-uploads` - Fetch all books uploaded by the logged-in reader
- **POST** `/api/books/create` - Create a book record (now supports `is_reader_upload` flag)
- Existing endpoints for cover and manuscript uploads work for reader uploads

#### 3. Repository Methods
- `findReaderUploads(userId: string)` - Query books where `is_reader_upload = true` for a specific user

### Navigation
- Added to Reader Profile Page under "My Uploads" menu item
- Two new routes added to App.tsx:
  - `MyUploadsReader` - List view
  - `UploadBookReader` - Upload form

### API Configuration
Updated `src/config/api.ts` with:
- `MY_READER_UPLOADS` - Endpoint to fetch reader uploads
- `CREATE_READER_UPLOAD` - Endpoint to create reader upload

## User Flow

1. **Reader navigates to Profile**
   - Sees "My Uploads" menu item
   
2. **Clicks on "My Uploads"**
   - Navigates to MyUploadsReader screen
   - Sees list of previously uploaded books
   - Or sees empty state if no books uploaded
   
3. **Clicks "+" button to add book**
   - Navigates to UploadBookReader screen
   - Fills in book details
   - Selects cover image (optional)
   - Selects manuscript file (required - EPUB or PDF)
   - Clicks "Upload Book"
   
4. **After successful upload**
   - Returns to My Uploads list
   - New book appears in the list
   - Can tap on book to start reading

## Key Differences from Author Upload

| Feature | Reader Upload | Author Upload |
|---------|--------------|---------------|
| Purpose | Personal use | Publishing/selling |
| Visibility | Private to reader | Public if published |
| Pricing | N/A | Free or paid |
| Categories/Tags | Not required | Required |
| Platform Fee | No | 20% of selling price |
| Approval Process | No | May require approval |

## File Structure
```
frontend/src/Screens/ReaderUploads/
├── MyUploadsReader.tsx     # List of uploaded books
├── UploadBookReader.tsx    # Upload form
└── index.ts                # Exports

backend/src/modules/books/
├── domain/entities/Book.ts              # Added is_reader_upload field
├── infrastructure/repositories/         
│   └── BookRepository.ts                # Added findReaderUploads method
└── interface/
    ├── controllers/BookController.ts    # Added getReaderUploads method
    └── routes/book.routes.ts            # Added my-reader-uploads route
```

## UI/UX Consistency
- Dark theme matching the existing app design
- Color scheme: 
  - Background: #272828
  - Cards: #1E1E1E
  - Primary gold: #D4AF37
  - Text: #FDFCF7
- Consistent with other screens in the app
- Responsive design for different screen sizes
- Loading and empty states

## Database Migration
To add the new field to existing database, run:
```sql
ALTER TABLE books 
ADD COLUMN IF NOT EXISTS is_reader_upload BOOLEAN DEFAULT FALSE;

UPDATE books 
SET is_reader_upload = FALSE 
WHERE is_reader_upload IS NULL;
```

## Future Enhancements
- Edit uploaded book details
- Delete uploaded books
- Sort/filter options (by date, title, author)
- Bulk upload support
- Cloud sync for uploaded books
- Reading statistics for personal uploads
- Notes and highlights for uploaded books
