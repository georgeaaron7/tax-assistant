# ArthSaathi

A prototype dashboard for small merchants in India. Start with sample transactions or upload a CSV to see a sales summary, estimated tax figures, a loan readiness score, and suggested government schemes.

Aaron George and Aditya Patil built ArthSaathi for the Paytm AI Hackathon and placed second at the in-person final at Paytm’s Mumbai office. [Hackathon recap](https://www.linkedin.com/posts/georgeaaron7_competing-live-at-the-paytm-mumbai-office-activity-7469659796443660288-aZAH)

## Run locally

Use Node.js 20.9 or newer.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000) and pick **Generate Sample Data** in onboarding to try it without a CSV.

The dashboard and text chat work without API keys. For speech recognition and playback, add `SARVAM_API_KEY` to `.env.local`. Set `PAYTM_AI_KEY` there to use the Paytm model for chat and transaction parsing. Set `PAYTM_AI_BASE_URL` only if you need to override the default endpoint.

In chat, switch on transaction mode and say something like “I paid 2,000 rupees for raw materials.” Review the amount and category before confirming. The entry appears in the dashboard for the current session.

The regulation screen uses bundled sample entries. Check the linked official sources before acting on an entry, and treat the tax figures as estimates.

Run `npm run lint` to check the code and `npm run build` to verify the production build.

## Demo

**Merchant dashboard** with generated sample transactions.

![ArthSaathi dashboard showing revenue, GST status, and matched schemes](docs/screenshots/dashboard.png)

**Loan readiness** for the same demo merchant.

![ArthSaathi loan readiness screen showing the score breakdown, strengths, and areas to improve](docs/screenshots/loan-readiness.png)
