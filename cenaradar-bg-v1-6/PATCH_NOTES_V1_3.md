# CenaRadar BG v1.3 Patch Notes

## Added

- `/scanner` page
- Brochure upload UI
- Image preview for uploaded brochure image
- Mock AI extraction
- Editable review table
- Approve/unapprove extracted rows
- Save approved rows as `ai_scan` offers
- Scanner offers appear in the main search
- Navigation between Home, Admin, and Scanner
- Updated Supabase schema policies for `ai_scan`

## Why mock extraction first?

Real OCR/AI is expensive and imperfect. The correct product flow is:

1. Upload brochure
2. Extract candidate products
3. Review/edit extracted data
4. Save approved products
5. Search and compare

v1.3 proves steps 1, 3, 4, and 5 without depending on an AI API yet.

## Next version

v1.4 should add real AI/OCR extraction through a protected server-side API route.
