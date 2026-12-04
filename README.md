# Dhruv Patel â€” Portfolio

A React + TypeScript portfolio built with Vite.

## Run locally

```sh
npm install
npm run dev
```

Create a production build with `npm run build` and preview it with `npm run preview`.

## Assets

- `public/selfie.jpg` â€” profile photo
- `public/resume.pdf` â€” downloadable rÃ©sumÃ©

## Contact form email delivery

The portfolio contact form sends messages through the Vercel `/api/contact` function and Resend. Add these environment variables in **Vercel ? Project Settings ? Environment Variables**, then redeploy:

- `RESEND_API_KEY` — create a Resend API key and keep it private.
- `RESEND_FROM_EMAIL` — a sender address on a domain verified in Resend, such as `Dhruv Patel <contact@yourdomain.com>`.
- `CONTACT_EMAIL` — inbox for submissions; defaults to `d62077299@gmail.com`.

For local testing, install/sign in to the Vercel CLI, link the project, add the variables with `vercel env pull`, then run `vercel dev` so the `/api/contact` function is available. `npm run dev` starts Vite only and does not run the API function.
