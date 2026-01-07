# CSV/Excel MCQ Import Format

## File Format
- **File Type**: Tab-separated values (.tsv, .csv with tabs, .txt)
- **Encoding**: UTF-8
- **Separator**: Tab character (`\t`)

## Required Columns

| Column Name | Description | Example | Required |
|-------------|-------------|---------|----------|
| `question_text` | The question | "What is the treatment for...?" | Yes |
| `option_a` | First option | "Appendectomy" | Yes |
| `option_b` | Second option | "Antibiotics only" | Yes |
| `option_c` | Third option (if needed) | "Conservative management" | No |
| `option_d` | Fourth option (if needed) | "Surgery" | No |
| `correct_answer` | Letter of correct option | "A", "B", "C", or "D" | Yes |
| `explanation` | Why the answer is correct | "Appendectomy is the definitive treatment..." | Yes |
| `subject` | Subject category | "Medicine", "Surgery", "Pediatrics", "Gynae" | Yes |
| `year` | Year of exam | "2025" | Yes |
| `month` | Month of exam | "January" or "1" | Yes |

## Important Notes

### Options
- **Minimum 2 options required** (option_a and option_b)
- **Maximum 4 options** (option_a through option_d)
- For questions with only 2 or 3 options, leave option_c and/or option_d empty

### Correct Answer
- Must be a single letter: `A`, `B`, `C`, or `D`
- Must correspond to an existing option
- Example: If answer is "A", option_a will be marked correct

### Month Format
- Accepts **full month names**: "January", "February", etc.
- Case-insensitive: "january", "JANUARY", "January" all work
- Also accepts **month numbers**: "1" for January, "2" for February, etc.

### HTML in Explanations
- `<br>` or `<br/>` tags are automatically converted to line breaks
- Other HTML should be avoided or will be stripped

### Subject Names
- Must be one of: **Medicine**, **Surgery**, **Pediatrics**, **Gynae**
- Case-sensitive (capitalize first letter)

## Example CSV Content

```tsv
question_text	option_a	option_b	option_c	option_d	correct_answer	explanation	subject	year	month
What is the treatment for acute appendicitis?	Appendectomy	Antibiotics only	Conservative management		A	Appendectomy is the surgical removal of the appendix. This is the definitive treatment for acute appendicitis.	Surgery	2025	January
Which drug is used for hypertension?	Amlodipine	Aspirin			A	Amlodipine is a calcium channel blocker used to treat high blood pressure.	Medicine	2025	February
```

## Sample File
See [sample-mcqs.tsv](../sample-mcqs.tsv) for a complete example with various question types.

## How to Create the File

### Option 1: Excel
1. Create columns with the exact header names above
2. Fill in your data
3. Save As → **Tab Delimited Text (.txt)** or **CSV (Tab delimited) (.txt)**

### Option 2: Google Sheets
1. Create columns with headers
2. Fill in data
3. File → Download → **Tab-separated values (.tsv)**

### Option 3: Text Editor
1. Use a text editor (Notepad++, VS Code, etc.)
2. Separate columns with Tab character (not spaces)
3. Save with .tsv or .txt extension

## Import Process

1. Go to **Admin → MCQs Manager → AI Import**
2. Click **"Upload CSV/Excel"** tab
3. Upload your .tsv/.csv/.txt file
4. Click **"Parse CSV"**
5. Review parsed MCQs
6. Click **"Add All MCQs to Database"**

## Error Handling

### Common Issues
- **"Row X: Skipping - less than 2 options"** → Add at least option_a and option_b
- **"Row X: Invalid correct answer"** → Ensure correct_answer is A/B/C/D and option exists
- **"CSV file is empty"** → File has no data rows (only header)

### Tips
- Test with a small file (2-3 MCQs) first
- Verify tab characters (not spaces) between columns
- Check that all required fields are filled
- Ensure subject names match exactly (case-sensitive)
