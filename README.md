# Playwright + TypeScript + Cucumber Automation Framework

A production-ready E2E test automation framework built with **Playwright**, **TypeScript**, and **Cucumber (BDD)**.

---

## Project Structure

```
├── src/
│   ├── features/          # Gherkin .feature files
│   ├── steps/             # Cucumber step definitions
│   ├── pages/             # Page Object Model classes
│   │   ├── base-page.ts   # Abstract base page
│   │   └── login-page.ts  # Login page example
│   ├── hooks/
│   │   └── hooks.ts       # Before/After hooks (browser setup + screenshots on failure)
│   └── support/
│       ├── world.ts       # Custom Cucumber World (browser state)
│       └── browser-manager.ts  # Playwright browser lifecycle
├── reports/               # Generated HTML/JSON reports & screenshots
├── cucumber.yaml          # Cucumber runner configuration
├── tsconfig.json          # TypeScript configuration
├── .env                   # Environment variables (BASE_URL, BROWSER, HEADLESS)
└── package.json
```

---

## Setup

```bash
# Install dependencies
npm install

# Install Playwright browsers
npx playwright install
```

---

## Running Tests

| Command                         | Description                         |
| ------------------------------- | ----------------------------------- |
| `npm test`                      | Run all tests (headless Chromium)   |
| `npm run test:db`               | Run database-only scenarios (`@db`) |
| `npm run test:api`              | Run API-only scenarios (`@api`)     |
| `npm run test:headed`           | Run with visible browser            |
| `npm run test:firefox`          | Run using Firefox                   |
| `npm run test:webkit`           | Run using WebKit/Safari             |
| `npm run test:tags -- "@smoke"` | Run tests by tag                    |
| `npm run report`                | Open the HTML report                |
| `npm run clean`                 | Remove reports and dist folders     |

---

## Environment Variables (`.env`)

| Variable             | Default                              | Description                               |
| -------------------- | ------------------------------------ | ----------------------------------------- |
| `BASE_URL`           | `https://bookcart.azurewebsites.net` | Application base URL                      |
| `API_BASE_URL`       | `https://bookcart.azurewebsites.net` | Base URL for API tests                    |
| `BROWSER`            | `chromium`                           | Browser: `chromium`, `firefox`, `webkit`  |
| `HEADLESS`           | `true`                               | Run headless (`true`) or headed (`false`) |
| `DB_ENABLED`         | `false`                              | Enables database test scenarios           |
| `DB_SERVER`          | empty                                | SQL Server host name or IP                |
| `DB_PORT`            | `1433`                               | SQL Server port                           |
| `DB_NAME`            | empty                                | Database name                             |
| `DB_USER`            | empty                                | Database username                         |
| `DB_PASSWORD`        | empty                                | Database password                         |
| `DB_ENCRYPT`         | `true`                               | SQL connection encryption                 |
| `DB_USERS_TABLE`     | `UserMaster`                         | User table used in registration DB checks |
| `DB_USERNAME_COLUMN` | `Username`                           | Username column used in DB checks         |

---

## Database Testing

1. Set DB variables in `.env` and enable DB tests:

- `DB_ENABLED=true`

2. Run database tests only:

- `npm run test:db`

Sample query scenario is in `src/features/database.feature` and uses SQL Server syntax.

UI-to-DB registration validation is in `src/features/registration-db.feature`:

- Registers a new BookCart user via UI
- Verifies the user exists in SQL Server by username

API validation is in `src/features/api.feature`:

- Verifies `GET /api/Book/GetCategoriesList` returns JSON array
- Verifies `GET /api/User/validateUserName/{userName}` returns boolean
- Verifies `POST /api/Login` rejects invalid credentials with `401`

---

## Writing Tests

### 1. Create a Feature file (`src/features/`)

```gherkin
Feature: My Feature
  Scenario: My scenario
    Given I am on the login page
    When I enter username "user"
    And I enter password "pass"
    Then I should be redirected to the dashboard
```

### 2. Create a Page Object (`src/pages/`)

Extend `BasePage` and define locators + actions for a specific page.

### 3. Create Step Definitions (`src/steps/`)

Import the page and bind Cucumber steps to page actions using `Given`, `When`, `Then`.

---

## Reports

After a test run, HTML and JSON reports are generated in `reports/`:

- `reports/cucumber-report.html` — visual HTML report
- `reports/cucumber-report.json` — machine-readable JSON

Screenshots are automatically captured on test failure and embedded in the HTML report.
