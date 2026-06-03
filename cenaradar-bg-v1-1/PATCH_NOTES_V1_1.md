# CenaRadar BG v1.1 Patch Notes

## Added

- `/admin` page
- Manual offer entry form
- Custom offers saved in browser localStorage
- Custom offers appear in homepage search results
- Delete custom offers
- Export custom offers as JSON
- Navigation between Home and Admin
- Version badge in UI

## Technical explanation

This version still does not use a backend database. That is intentional.

The goal is to build the product flow before adding complexity:

1. Create offer data manually
2. Save it somewhere
3. Display it in search results
4. Validate the data fields we need
5. Later replace localStorage with Supabase

## Interview explanation

“I first built the product using mock data, then added an admin flow for creating offer records. In v1.1 the records are stored in browser localStorage, which is not production-ready but is useful for proving the UI and data model. The next version will move this data to Supabase/PostgreSQL.”
