# tahalaxmidhar
Personal Portfolio

## Editing the website

Edit the HTML files in `partials/`. Each file contains one part of the page.

| File | Content |
| --- | --- |
| `00-head.html` | Page title, metadata and stylesheets |
| `01-navigation.html` | Navigation bar |
| `02-hero.html` | Opening introduction |
| `03-about.html` | About Me |
| `04-education.html` | Education |
| `05-achievements.html` | Milestones and Experiences |
| `06-explorations.html` | Fields of Exploration |
| `07-projects.html` | Projects |
| `08-photography.html` | Photography gallery |
| `09-contact.html` | Contact Me |
| `10-footer.html` | Footer and closing page markup |

After editing, run this command from the project folder with Node.js installed.

```sh
node build.mjs
```

This assembles the files into `index.html`. Open `index.html` to preview the site, then commit and push both the edited partials and the generated `index.html` when publishing. Avoid editing `index.html` directly because the next build replaces it.

The existing `styles.css` and `script.js` still work as before. No build command is needed by the website host.
