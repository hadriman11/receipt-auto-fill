# Receipt Auto-Fill Web App

AI Intern Assessment submission. A Next.js app that lets you upload a receipt image, uses **Google Gemini (gemini-1.5-flash)** to extract the key fields, and pre-fills a form you can review, edit, and submit.

## Features

- Upload any receipt image (JPG, PNG, WebP)
- Generative AI extracts: **Merchant**, **Date**, **Total**, **Currency**
- Editable form for review before submit
- Submitted entries saved to in-memory state + browser `localStorage`
- Deployed on Vercel

## Live demo

[https://receipt-auto-fill.vercel.app/](https://receipt-auto-fill.vercel.app/)

## Tech stack

- **Next.js 14** (App Router) — frontend + serverless API
- **@google/generative-ai** — Gemini vision for receipt parsing
- **Vercel** — hosting

## Model & prompt

openrouter/auto (OpenRouter free router — auto-selects best available free vision model)

The receipt image is sent as a base64-encoded vision input alongside this prompt:

> You are a receipt parser. Look at the receipt image and extract:
> - merchant: the store/business name
> - date: in YYYY-MM-DD format
> - total: the final total amount as a number only (no currency symbol)
> - currency: 3-letter ISO code (USD, MYR, EUR, GBP, SGD, etc.)
>
> Respond with ONLY a valid JSON object, no markdown, no commentary.
> If a field is not visible, use null for that field.

The response is parsed as JSON and used to pre-fill the form.

## Run locally

```bash
git clone https://github.com/YOUR-USERNAME/receipt-auto-fill.git
cd receipt-auto-fill
npm install
```

Create `.env.local`:

```
GEMINI_API_KEY=your-key-here
```

Get a free key at [aistudio.google.com/apikey](https://aistudio.google.com/apikey).

Then:

```bash
npm run dev
```

Open http://localhost:3000

## Deploy to Vercel

1. Push the repo to GitHub
2. Import it on [vercel.com/new](https://vercel.com/new)
3. Add the environment variable `GEMINI_API_KEY`
4. Deploy
