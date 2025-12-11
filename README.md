# Technical Test: DappLooker

## Setup
1. Clone repo: `git clone <repo>`
2. Install: `npm install`
3. Copy `.env.example` to `.env` and add your OpenAI key (get free trial at openai.com).
4. Run dev: `npm run start` (server at http://localhost:3000)

## APIs
- POST /api/token/insight/:id (body: {vs_currency, history_days})
- GET /api/hyperliquid/pnl/:wallet?start=YYYY-MM-DD&end=YYYY-MM-DD