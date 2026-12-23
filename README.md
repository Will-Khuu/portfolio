# portfolio

My personal site. It has two views:

- **Ask William AI.** You ask a question and an AI version of me answers from my resume. Each answer shows which parts of my profile it used, and can open a project or job in a side panel.
- **View my work.** A plain page with the main numbers from my projects and jobs, my experience, and my skills. No AI involved. `?view=work` links straight to it.

Most of the site works without the AI. The buttons, tiles and dock just open panels, so most visits cost nothing.

## How it works

- Everything about me lives in one file, `src/content/profile.ts`. The panels, the work page and the chat all read from it, so the chat shouldn't be able to say anything the page doesn't.
- Typed questions go to `/api/chat`, which calls Claude Haiku with a prompt built from that file and streams the answer back.
- The model has one tool, `cite`. It lists the parts of my profile the answer used and can pick one to open in the panel. The server only accepts ids from a fixed list, so the source chips can't point at something made up.
- There are three answer styles. The default gives a few sentences, Deep dive goes longer and more technical, and Recruiter stays under 60 words and leads with the result.
- If it doesn't know something, like my GPA, it's supposed to say so and point you to my email instead of guessing.
- `?query=` links work too. `?query=projects` opens the Projects panel, and anything else gets asked as a question.

## Limits

I didn't want someone to burn through my API key, so:

- 4 questions per visitor
- 500 characters per question
- 20 requests per hour per IP, plus a same-origin check
- a monthly spend cap on the key itself

## Testing

I ran 15 questions against it plus a few in each answer style: normal ones, things it shouldn't know, and some off-topic or prompt-injection ones. It answered from the profile, said "I don't have that on here" for the rest, and declined the off-topic stuff. Every normal answer came back with source chips.

`npm test` runs the unit tests. Some of them check the content file: every number on the site has to show up in my resume bullets, and every tile and skill has to point at something real in the profile.

On a phone, Lighthouse gives both views 100 for performance, accessibility, best practices and SEO.

## Running it

```
npm install
echo 'ANTHROPIC_API_KEY=your-key' > .env.local
npm run dev
```

Built with Next.js, TypeScript, Tailwind, and the Anthropic SDK.
