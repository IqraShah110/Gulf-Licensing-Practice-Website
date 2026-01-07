# MCQ Database Architecture

## Overview
The MCQ system uses a **hash-based deduplication strategy** with an **appearances array** to efficiently store questions that appear in multiple exams while avoiding data duplication.

## Schema Design

### MCQ Document Structure
```typescript
{
  id: string,              // UUID for unique identification
  question: string,        // The question text
  options: string[],       // 2-4 answer options
  correctOption: number,   // 0-indexed correct answer
  explanation: string,     // Why the answer is correct
  subject: string,         // Medicine | Surgery | Pediatrics | Gynae
  appearances: [           // Array of exam appearances
    { year: number, month: number },
    { year: number, month: number },
    ...
  ],
  hash: string,            // MD5 hash of normalized question + sorted options
  createdAt: Date,
  updatedAt: Date
}
```

## Key Features

### 1. Hash-Based Deduplication
- Every MCQ gets a **unique hash signature** based on:
  - Normalized question text (trimmed, lowercase)
  - Sorted options (trimmed, lowercase)
- Same question = same hash, preventing duplicates
- Hash is indexed with `unique: true` constraint

### 2. Appearances Array
- Stores **when** a question appeared, not copies of the question
- Example: Same question in Jan 2024, Mar 2024, Dec 2024
  ```javascript
  appearances: [
    { year: 2024, month: 1 },
    { year: 2024, month: 3 },
    { year: 2024, month: 12 }
  ]
  ```

### 3. Automatic Merging
When adding MCQs:
- **New question?** → Insert with appearances array
- **Existing question + same appearance?** → Skip or flag as duplicate
- **Existing question + new appearance?** → Update appearances array using `$addToSet`

## Database Indexes

Run `node scripts/setup-mcq-indexes.mjs` to create:

1. **hash_unique**: `{ hash: 1 }` - Prevents duplicate questions
2. **subject_appearances**: `{ subject: 1, "appearances.year": 1, "appearances.month": 1 }` - Fast filtering
3. **id_unique**: `{ id: 1 }` - Fast ID lookups

## API Behavior

### Creating Single MCQ (`/api/admin/mcqs/create`)
```javascript
POST /api/admin/mcqs/create
{
  question: "...",
  options: ["...", "...", "...", "..."],
  correctOption: 2,
  explanation: "...",
  subject: "Medicine",
  appearances: [
    { year: 2024, month: 12 },
    { year: 2025, month: 1 }
  ]
}
```

**Response:**
- If new → Creates MCQ with appearances
- If exists → Adds new appearances to existing MCQ

### Batch Import (`/api/admin/mcqs/batch-create`)
```javascript
POST /api/admin/mcqs/batch-create
{
  mcqs: [
    { question: "...", options: [...], year: 2024, month: 12, ... },
    { question: "...", options: [...], year: 2024, month: 12, ... }
  ],
  autoResolveDuplicates: false
}
```

**Response:**
```javascript
{
  success: true,
  added: 15,      // New MCQs created
  updated: 3,     // Existing MCQs with new appearances
  skipped: 2      // Exact duplicates
}
```

## Benefits

1. **Storage Efficiency**: No duplicate question text/options
2. **Data Integrity**: Hash constraint prevents accidental duplicates
3. **Flexible Querying**: Find MCQs by subject + year + month
4. **Historical Tracking**: See all times a question appeared
5. **Easy Updates**: Add new appearances without creating new records

## Migration from Old Schema

If you have old MCQs with separate `year` and `month` fields:

```javascript
// The system handles backward compatibility
// Old format: { year: 2024, month: 12 }
// Converted to: { appearances: [{ year: 2024, month: 12 }] }
```

## Querying Examples

### Find all MCQs for specific exam
```javascript
db.mcqs.find({
  subject: "Medicine",
  "appearances": { 
    $elemMatch: { year: 2024, month: 12 }
  }
})
```

### Count MCQs per month (Aggregation)
```javascript
db.mcqs.aggregate([
  { $unwind: "$appearances" },
  { $group: {
    _id: { year: "$appearances.year", month: "$appearances.month" },
    count: { $sum: 1 }
  }}
])
```

### Find questions appearing multiple times
```javascript
db.mcqs.find({
  "appearances.1": { $exists: true }  // Has at least 2 appearances
})
```

## Best Practices

1. **Always validate hash uniqueness** before manual DB operations
2. **Use $addToSet** when adding appearances to prevent duplicates
3. **Index regularly queried fields** for performance
4. **Backup before bulk operations** to prevent data loss
5. **Monitor index usage** with `explain()` queries
