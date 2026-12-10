# PaySplit

**Automating how your salary is distributed.**

PaySplit is a fintech web application that helps salaried individuals automatically distribute their incoming salary across multiple financial destinations using configurable allocation rules.

Users can create Wallets for personal financial goals and add Beneficiaries for payments to other people or organisations. Once an eligible salary payment is confirmed, PaySplit applies the user's active split rules according to their configured priorities.

## Project Overview

Managing salary distributions manually every month can be repetitive and difficult to track.

PaySplit aims to simplify this process by allowing users to define how their salary should be distributed before it arrives.

For example, a user receiving a monthly salary of ₦600,000 could configure the following rules:

| Destination | Allocation |
|---|---:|
| Tithe | 10% |
| Mother | ₦100,000 |
| Brother | ₦50,000 |
| Savings Wallet | ₦200,000 |
| Remaining balance | ₦190,000 |

The backend handles the actual allocation and financial processing. The frontend provides the interface through which users configure rules, manage destinations and monitor their transactions.

## My Role

**Frontend Engineer**

This project is being developed as a frontend engineering assessment.

My responsibility is to build the user-facing web application and integrate it with the provided backend API.

The frontend does not implement payment processing, the allocation engine, database operations or the financial ledger.

## Key Features

The application is being developed to support:

- User registration and authentication.
- Email verification and onboarding.
- KYC and verification status.
- Salary account information.
- Dashboard and financial overview.
- Wallet creation and management.
- Beneficiary management.
- Fixed-amount and percentage-based split rules.
- Split-rule priorities and management.
- Manual split execution where supported.
- Transaction history and transaction details.
- Notifications and account settings.

*Features will be marked as complete as they are implemented and tested.*

## Technology Stack

| Technology | Purpose |
|---|---|
| React JS | Frontend development |
| Vite | Development environment and build tool |
| JavaScript (ES6+) | Application logic |
| CSS Modules | Component-level styling |
| React Router DOM | Client-side navigation |
| Axios | Backend API communication |
| TanStack Query | Server-state management |
| React Hook Form | Form management |
| Zod | Form validation |
| Lucide React | Interface icons |
| Sonner | Toast notifications |

## Project Structure

The application uses a feature-based folder structure to keep related components, pages and functionality organised.

```text
src/
├── app/
│   ├── App.jsx
│   ├── router.jsx
│   └── providers.jsx
│
├── assets/
│   ├── images/
│   └── fonts/
│
├── components/
│   ├── ui/
│   ├── layout/
│   └── shared/
│
├── features/
│   ├── auth/
│   ├── onboarding/
│   ├── dashboard/
│   ├── wallets/
│   ├── beneficiaries/
│   ├── split-rules/
│   ├── transactions/
│   ├── analytics/
│   └── settings/
│
├── context/
├── hooks/
├── lib/
├── utils/
├── main.jsx
└── index.css
```

Each feature directory is responsible for its own pages and feature-specific components. Shared components are maintained separately to encourage reuse and consistency.

## Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js (LTS recommended).
- npm.
- Git.

### Installation

1. Clone the repository:

```bash
git clone https://github.com/Giwastech1/paysplit
```

2. Navigate into the project directory:

```bash
cd paysplit
```

3. Install dependencies:

```bash
npm install
```

4. Start the development server:

```bash
npm run dev
```

5. Open the local URL displayed in your terminal. By default:

```text
http://localhost:5173
```

### Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts the development server |
| `npm run build` | Builds the application for production |
| `npm run preview` | Previews the production build |
| `npm run lint` | Runs ESLint checks |

## API Integration

PaySplit's frontend consumes the backend API provided for the assessment.

API documentation (Swagger):

https://paysplit-be-dev-14573850302.europe-west1.run.app/docs

The frontend uses Axios for HTTP communication and TanStack Query for managing server data, including loading states, caching, errors and updates.

The backend remains the authoritative source for financial balances, salary confirmation, allocation calculations and transaction outcomes.

## Engineering Approach

The project follows a structured frontend engineering approach:

- **Requirements-driven development:** Implementation is guided by the product requirements and defined user journeys.
- **Design consistency:** The supplied Figma designs serve as the visual reference.
- **Feature-based architecture:** Application functionality is organised into independent feature modules.
- **Reusable components:** Common interface elements are shared where appropriate.
- **Server-state management:** Backend data is managed separately from local interface state.
- **Form validation:** User inputs are validated before submission.
- **Responsive design:** Interfaces are designed to work across desktop, tablet and mobile devices.
- **Accessibility:** Semantic markup, keyboard accessibility and appropriate visual contrast are considered.
- **API-driven functionality:** Financial operations are handled by the backend rather than simulated in the frontend.

## Project Status

**Status: In Development**

The initial React project setup and application foundation have been established. Feature implementation and backend integration are ongoing.

## Important Notes

- This is a frontend-only implementation.
- No real financial transactions are processed by the frontend independently.
- API availability and supported functionality depend on the provided backend.
- No private credentials, API secrets or sensitive user information should be committed to this repository.

## Acknowledgements

Developed as part of a frontend engineering assessment for the PaySplit project.