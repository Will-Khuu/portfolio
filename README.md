# portfolio

My personal site. It has two views:

- **Ask William AI.** You ask a question and an AI version of me answers from my resume. Each answer shows which parts of my profile it used, and can open a project or job in a side panel.
- **Work.** A plain page with every project, my experience, education and skills. Each project's main result is drawn as a bar next to the baseline it's compared with, and opens a panel with a short model card (task, approach, evaluation, limits). No AI involved. `?view=work` links straight to it.

Most of the site works without the AI. The project rows, links and dock just open panels, so most visits cost nothing.

## How it works

- Everything about me lives in one file, `src/content/profile.ts`. The panels, the work page and the chat all read from it, so the chat shouldn't be able to say anything the page doesn't.
- Typed questions go to `/api/chat`, which calls Claude Haiku with a prompt built from that file and streams the answer back.
- The model has one tool, `show_panel`. It picks the project, job or section to open in the side panel. The server only accepts ids from a fixed list, so it can't open something made up.
- Answers start short (under 60 words, leading with the result). After an answer there's a "More technical" button that switches to a longer, more technical style.
- If it doesn't know something, like my GPA, it's supposed to say so and point you to my email instead of guessing.
- `?query=` links work too. `?query=projects` opens the Projects panel, and anything else gets asked as a question.

## Limits

I didn't want someone to burn through my API key, so:

- 4 questions per visitor
- 500 characters per question
- 20 requests per hour per IP, plus a same-origin check
- a monthly spend cap on the key itself

## Testing

I ran 15 questions against it plus a few in each answer style: normal ones, things it shouldn't know, and some off-topic or prompt-injection ones. It answered from the profile, pointed people to my email for the rest, and declined the off-topic stuff.

`npm test` runs the unit tests. Some of them check the content file: every number on the site has to show up in my resume bullets, and every tile and skill has to point at something real in the profile.

On a phone, Lighthouse gives both views 100 for performance, accessibility, best practices and SEO.

## Running it

```
npm install
echo 'ANTHROPIC_API_KEY=your-key' > .env.local
npm run dev
```

Built with Next.js, TypeScript, Tailwind, and the Anthropic SDK.
