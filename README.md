# LexHacks Hackathon

Firebase project: `lexhacks26`

Live site: https://lexhacks26.web.app

## Local Commands

```bash
npx -y firebase-tools@latest use
npx -y firebase-tools@latest deploy --only hosting
npx -y firebase-tools@latest deploy --only auth
```

## Auth

The app uses Firebase Authentication with email/password sign-in. New sign-ups
create a Firebase Auth user and save the submitted name on the user's Firebase
Auth profile.

## AI Chat

The signed-in page includes an AI chat UI with optional image upload. The AI
request is routed through a Python Firebase Function at `/api/chat` so the
Featherless API key is not exposed in browser code.

Cloud Functions require the Firebase project to be on the Blaze plan. Store the
Featherless key in `functions/.env.lexhacks26` and deploy:

```bash
npx -y firebase-tools@latest deploy --only functions:chat
npx -y firebase-tools@latest deploy --only hosting
```

Python dependencies are listed in `functions/requirements.txt`. A local project
venv has `openai` installed for development.
