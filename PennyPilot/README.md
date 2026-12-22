# PennyPilot — Smart Income & Expense Tracker

PennyPilot is a responsive, browser-based personal finance tracker built with **HTML5, CSS3 and vanilla JavaScript**. It is designed to help students understand where their money comes from and where it goes.

## Features

### Core features
- Add income and expense transactions with description, amount, category and date.
- Live total income, total expenses and available balance.
- Visually distinct income and expense entries.
- Delete transactions and instantly recalculate totals.
- Form validation with helpful error messages.
- Friendly empty state when there are no entries.
- Saves transactions in browser `localStorage`.

### Bonus features
- Dark/light theme toggle (saved in local storage).
- Category-wise expense breakdown with percentage bars.
- Search by description or category.
- Filter by income or expense.
- Export transaction data as CSV.

## Run the project

1. Download or clone this repository.
2. Open the project folder.
3. Double-click `index.html`, or open it with VS Code Live Server.
4. Add a transaction to get started.

No package installation or framework is required.

## Project structure

```text
PennyPilot/
├── index.html
├── style.css
├── script.js
└── README.md
```

## How it works

1. The HTML form collects the transaction details.
2. JavaScript validates the fields and creates a transaction object.
3. The transaction is added to an array and saved in `localStorage`.
4. The summary cards use `reduce()` to calculate income and expenses.
5. The transaction list and category chart are rendered dynamically.
6. Deleting an item updates storage and redraws the dashboard.

## JavaScript concepts demonstrated

- `const` and `let`
- Arrow functions
- Template literals
- Destructuring in function parameters
- Array methods: `map()`, `filter()`, `reduce()`, `sort()`
- DOM selection and event listeners
- Form validation
- `localStorage`
- `Blob` and object URLs for CSV export
- `Intl.NumberFormat` for Indian Rupee formatting

## AI assistance disclosure

AI assistance was used for project planning, UI ideas, code drafting and debugging explanations. The submitted code should be reviewed, tested and understood by the student. Update this section to accurately describe the AI help used during your own development.

## Suggested Git commit history

```bash
git init
git add .
git commit -m "Create PennyPilot HTML structure"
git add style.css
git commit -m "Add responsive dashboard styling"
git add script.js
git commit -m "Implement transactions and local storage"
git add README.md
git commit -m "Document project features and setup"
```

## Testing checklist

- [ ] Add an income transaction.
- [ ] Add an expense transaction.
- [ ] Confirm all three summary values update correctly.
- [ ] Try an empty description and an invalid amount.
- [ ] Delete a transaction and verify the summary changes.
- [ ] Refresh the browser and check that transactions remain.
- [ ] Search and filter transactions.
- [ ] Switch dark/light mode.
- [ ] Export a CSV file.
- [ ] Test at mobile, tablet and desktop widths.

## Important

Data is stored in the current browser only. Clearing browser site data can remove saved transactions. This is a front-end learning project, not a bank-connected financial service.
