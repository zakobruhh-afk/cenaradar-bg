# CenaRadar BG v1.4 Patch Notes

## Fixed

- v1.3 scanner did not actually scan PDFs/images.
- v1.3 used the selected store fallback, so a Billa PDF could be saved as Lidl if the dropdown was left on Lidl.
- v1.3 returned only fixed mock products.

## Added

- `/api/scan-brochure` server-side route
- OpenAI SDK dependency
- Real AI/PDF/image extraction when `OPENAI_API_KEY` is configured
- Mock fallback when `OPENAI_API_KEY` is missing
- File-name based store detection for common BG stores
- Scanner loading state
- Better scanner messages
- AI prompt asks for up to 80 visible promotional products from all pages
- Review flow remains mandatory before saving

## Setup

Add to `.env.local`:

```env
OPENAI_API_KEY=your-openai-key
OPENAI_MODEL=gpt-4.1-mini
```

Restart:

```bash
npm run dev
```
