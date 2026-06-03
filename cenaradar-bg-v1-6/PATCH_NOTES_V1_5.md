# CenaRadar BG v1.5 Patch Notes

## Changed

- Replaced OpenAI scanner with Gemini REST scanner.
- Uses `GEMINI_API_KEY` instead of `OPENAI_API_KEY`.
- Default model: `gemini-flash-latest`.
- Removed OpenAI dependency from `package.json`.

## Added

- Gemini PDF/image extraction through `/api/scan-brochure`
- Uses `X-goog-api-key` header
- Supports PDF/image inline data
- Mock fallback when `GEMINI_API_KEY` is missing

## Setup

Create `.env.local`:

```env
GEMINI_API_KEY=your-gemini-api-key
GEMINI_MODEL=gemini-flash-latest
```

Restart:

```bash
npm run dev
```

## Security

Do not paste real API keys in chats, screenshots, GitHub, Discord, or README files.
If a key is exposed, revoke/delete it and create a new one.
