# SkillBridge

SkillBridge gives new starters a place to rehearse everyday workplace tasks before their first shift. Learners can read a roster, assemble a shift-change email, and practise asking a supervisor for help. Activities show one question at a time. Tap Sam, the on-screen guide, to hear the question, answer choices, or feedback. Select **Show words** to read the prompt. The voice comes from the browser’s speech service. Learners can pause, come back, or try again. The progress page provides a printable practice summary for an onboarding conversation.

![SkillBridge home screen with three large choices: Read a roster, Write an email, and Ask for help](docs/dashboard.jpg)

## Run locally

```sh
cd frontend
npm ci
npm start
```

Open http://localhost:3000. To run the checks, use `npm test -- --watchAll=false` and `npm run build` from `frontend`.

## How it works

The React app runs three authored scenarios and scores responses in the browser. Drafts, answers, and best scores are saved on the current device through browser storage. The summary reflects practice in that browser. The Django application contains the original quiz, AI feedback, and speech endpoints. The current training experience runs independently of those endpoints and requires no API keys.

The existing public frontend is [hosted on Vercel](https://skill-bridge-eight.vercel.app/). Build from the `frontend` directory and serve its `build` output. Direct visits to client routes such as `/lessons/roster` and `/progress` need the host’s single-page-app fallback to `index.html`.
