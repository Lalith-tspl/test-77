# Research Reports - File & Database Saving

## ✅ What Was Fixed

Generated research reports are now automatically saved to **both the database and file system**.

## 📁 Where Files Are Saved

### File System
- **Location**: `./reports/` folder in your project root
- **Format**: Markdown (`.md`) files
- **Naming**: `{topic}_{timestamp}.md`
- **Example**: `diabetes_treatment_2025-10-17T10-45-30-123Z.md`

### Database (Supabase)
- **Table**: `DeepResearchReport`
- **Fields Saved**:
  - `userId` - User who generated the report
  - `topic` - Research topic
  - `status` - "completed"
  - `filePath` - Filename in reports folder
  - `markdown` - Full markdown content
  - `pmidsUsed` - Array of PubMed IDs used
  - `wordCount` - Total word count
  - `referenceCount` - Number of papers cited
  - `createdAt` / `updatedAt` - Timestamps

## 🔧 Updated API Routes

### 1. LangChain Stream (`/api/deep-research/langchain-stream`)
- ✅ Saves to database
- ✅ Saves markdown file
- ✅ Returns report via stream

### 2. Multi-Agent Stream (`/api/deep-research/multi-agent-stream`)
- ✅ Saves to database
- ✅ Saves markdown file
- ✅ Returns report via stream

### 3. List Reports (`/api/deep-research/reports`)
- **GET** - Fetch all user's reports
- Returns: `id`, `topic`, `status`, `filePath`, `wordCount`, `referenceCount`, `createdAt`

### 4. Get/Delete Report (`/api/deep-research/reports/[id]`)
- **GET** - Fetch single report with full markdown
- **DELETE** - Delete a report from database

## 📊 Usage Example

### Generate Research
```typescript
const response = await fetch('/api/deep-research/langchain-stream', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    topic: 'Diabetes Treatment',
    topK: 5,
    nSections: 5
  })
});
```

### List All Reports
```typescript
const response = await fetch('/api/deep-research/reports');
const { reports } = await response.json();
```

### Get Single Report
```typescript
const response = await fetch(`/api/deep-research/reports/${reportId}`);
const { report } = await response.json();
console.log(report.markdown); // Full markdown content
```

### Delete Report
```typescript
await fetch(`/api/deep-research/reports/${reportId}`, {
  method: 'DELETE'
});
```

## 🗂️ File Structure

```
project-root/
├── reports/                          # Generated markdown files
│   ├── diabetes_treatment_2025-10-17T10-45-30-123Z.md
│   └── cancer_research_2025-10-17T11-20-15-456Z.md
├── src/
│   └── app/
│       └── api/
│           └── deep-research/
│               ├── langchain-stream/route.ts    # ✅ Saves files
│               ├── multi-agent-stream/route.ts  # ✅ Saves files
│               └── reports/
│                   ├── route.ts                 # List reports
│                   └── [id]/route.ts            # Get/Delete report
└── prisma/
    └── schema.prisma                 # DeepResearchReport model
```

## 🔒 Security

- ✅ All routes require authentication
- ✅ Users can only access their own reports
- ✅ Files are saved server-side (not exposed publicly)
- ✅ Database queries filter by `userId`

## 📝 Notes

- The `reports/` folder is added to `.gitignore` to avoid committing generated files
- Files are saved with sanitized filenames (special characters replaced with underscores)
- Both saving methods happen automatically after research generation completes
- If database save fails, the file is still saved (and vice versa)
