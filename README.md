# Code of Talent

Code of Talent is a static dashboard-style web app built with HTML, CSS, and JavaScript. It recreates a learning platform interface with authentication, user profiles, programs, participants, and program detail pages.

## Features

- Create account and log in
- Profile dropdown with profile access and logout
- Editable user profile and avatar
- Programs saved per account
- Add, edit, open, and delete programs
- Participants table with add/remove actions
- E-mail validation with RegEx
- Data persistence through JSON Server, with localStorage fallback

## Tech Stack

- HTML
- CSS
- JavaScript
- JSON Server

## Run Locally

Install dependencies:

```bash
npm install
```

Start the JSON Server API:

```bash
npm run api
```

In another terminal, start the static site:

```bash
python -m http.server 4173
```

Open the app:

```text
http://localhost:4173
```

## Notes

The app uses `db.json` when JSON Server is running on `http://localhost:3001`. If the API is unavailable, it falls back to `localStorage`.
