# LexHacks Hackathon

Firebase project: `lexhacks-hackathon`

Live site: https://lexhacks-hackathon.web.app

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
