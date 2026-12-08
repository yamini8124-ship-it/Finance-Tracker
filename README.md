# FinWise -- Smart Money Manager

FinWise is a simple personal finance tracker web application designed to
help users record their income and expenses, monitor their available
balance, plan monthly budgets, set savings goals, and keep track of
recurring subscriptions.

## Features

-   **Dashboard:** View total income, total expenses, available balance,
    and savings rate for the current month.
-   **Transactions:** Add, edit, delete, search, and filter income and
    expense transactions.
-   **Monthly Budgets:** Set spending limits for different categories
    and monitor the amount spent against each limit.
-   **Savings Goals:** Create savings goals by entering a goal name,
    target amount, and amount already saved.
-   **Subscription Tracker:** Record subscription services, payment
    amounts, and upcoming payment dates.
-   **Charts:** View income versus expenses and an expense-category
    breakdown.
-   **Smart Insights:** See finance-related messages and upcoming
    subscription reminders.
-   **CSV Export:** Export transaction records as a CSV file.
-   **Theme Toggle:** Switch between light and dark themes.

## Technologies Used

-   HTML5
-   CSS3
-   JavaScript
-   Chart.js (loaded through a CDN)
-   Browser Local Storage

## Project Structure

``` text
Finance-Tracker/
├── index.html
├── style.css
├── script.js
├── Screenshot 2026-12-08 160246.png
├── Screenshot 2026-12-08 160303.png
├── Screenshot 2026-12-08 160329.png
├── Screenshot 2026-12-08 160345.png
└── Screenshot 2026-12-08 160357.png
```

## How to Run the Project

1.  Open the repository:
    [Finance-Tracker](https://github.com/yamini8124-ship-it/Finance-Tracker).
2.  Download the project files or clone the repository.
3.  Keep `index.html`, `style.css`, and `script.js` in the same folder.
4.  Open `index.html` in a modern web browser.
5.  Add transactions, budgets, savings goals, and subscriptions using
    the website.

No separate package installation or backend server is required for the
current front-end version. An internet connection is needed to load the
Chart.js library from its CDN.

## Data Storage

The application uses the browser's Local Storage to save transactions,
budgets, savings goals, subscriptions, and the selected theme on the
current browser. The data is stored locally in that browser and is not
automatically synchronized between different devices or browsers.

## Usage Notes

-   Dashboard totals are calculated from transactions recorded for the
    current month.
-   Use the transaction category and type fields consistently so that
    budget tracking and charts can group expenses correctly.
-   Subscription entries are tracked separately; add a corresponding
    expense transaction if you want that payment included in the
    dashboard's expense total.

## Project Repository

<https://github.com/yamini8124-ship-it/Finance-Tracker>

## License

No license has been specified for this repository.
