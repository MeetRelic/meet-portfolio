# Meet Gandhi — Portfolio

A single-page React portfolio styled with Tailwind CSS. It includes responsive work, about, and contact sections, CSS motion, and reduced-motion support.

## Run locally

```sh
npm install
npm run dev
```

The roles and projects on the rotating disc live in `src/projects.js`; each can take an optional `stat`, `link` and `image`. Skills and profile links are at the top of `src/App.jsx`, and the animated developer illustration is `src/DeveloperScene.jsx`.

The career story below the disc is written in `src/chapters.js`.

The resume download is `src/Meet-Gandhi-Resume.pdf`; replace that file to update it.

## Music

- Track: [Space City](https://opengameart.org/content/space-city) by MintoDog
- Source: OpenGameArt.org
- Licence: [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) (public domain), so it is free to use and needs no attribution
- File: `src/space-city.mp3`, made quieter and compressed from the original

It is off until a visitor turns it on, and downloads only then.
