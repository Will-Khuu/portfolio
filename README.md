# portfolio

My personal site. Instead of a static page, you can ask it questions and an AI version of me answers from my resume. It can also open cards for my projects, experience, skills, resume, and contact info.

The buttons work without the AI. Clicking Projects or Skills just shows the card, so most visits cost nothing.

## How it works

- Everything about me lives in one file, `src/content/profile.ts`. The cards and the chat both read from it, so the chat shouldn't be able to say anything the page doesn't.
- Typed questions go to `/api/chat`, which calls Claude Haiku with a prompt built from that file and streams the answer back.
- The model has one tool, `show_card`. When it calls it, the page renders the matching card under the answer. It's one model call per question.
- If it doesn't know something, like my GPA, it's supposed to say so and point you to my email instead of guessing.
- `?query=` links work too. `?query=projects` opens the Projects card, and anything else gets asked as a question.

## Limits

I didn't want someone to burn through my API key, so:

- 4 questions per visitor
- 500 characters per question, 600 tokens per answer
- 20 requests per hour per IP, plus a same-origin check
- a monthly spend cap on the key itself

## Testing

Before deploying I ran 15 questions against it: normal ones, things it shouldn't know, and some off-topic or prompt-injection ones. It answered from the profile, said "I don't have that on here" for the rest, and declined the off-topic stuff. The first run caught two problems. It switched to third person when declining, and it sometimes opened a card with no text. I fixed both in the prompt and the UI.

`npm test` runs the unit tests for the request checks.

## Running it

```
npm install
echo 'ANTHROPIC_API_KEY=your-key' > .env.local
npm run dev
```

Built with Next.js, TypeScript, Tailwind, and the Anthropic SDK. Hosted on Vercel.
