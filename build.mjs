import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('.', import.meta.url));
const partials = join(root, 'partials');

// This order is the order in which the sections appear on the page.
const files = [
  '00-head.html',
  '01-navigation.html',
  '02-hero.html',
  '03-about.html',
  '04-education.html',
  '05-achievements.html',
  '06-explorations.html',
  '07-projects.html',
  '08-photography.html',
  '09-contact.html',
  '10-footer.html',
];

// Used only for the initial split of the existing page.
const starts = [
  null,
  '    <header>',
  '    <main>',
  '             ABOUT',
  '        <section class="section" id="education">',
  '        <!-- MILESTONES & EXPERIENCES SECTION -->',
  '             EXPLORATIONS',
  '             PROJECTS',
  '             CREATIVE SPACE',
  '             CONTACT',
  '    </main>',
];
const banners = new Set([3, 6, 7, 8, 9]);

if (process.argv.includes('--split')) {
  await mkdir(partials, { recursive: true });
  if ((await readdir(partials)).length) {
    throw new Error('Partials already exist. Edit them and run node build.mjs.');
  }
  const page = await readFile(join(root, 'index.html'), 'utf8');
  const offsets = [0];
  for (let i = 1; i < starts.length; i++) {
    const found = page.indexOf(starts[i], offsets[i - 1]);
    if (found < 0) throw new Error('Missing section: ' + files[i]);
    const offset = banners.has(i)
      ? page.lastIndexOf('        <!-- =================================', found)
      : found;
    if (offset <= offsets[i - 1]) throw new Error('Invalid section order: ' + files[i]);
    offsets.push(offset);
  }
  offsets.push(page.length);
  for (let i = 0; i < files.length; i++) {
    await writeFile(join(partials, files[i]), page.slice(offsets[i], offsets[i + 1]));
  }
  console.log('Created editable files in partials/.');
} else {
  const sections = await Promise.all(files.map(file => readFile(join(partials, file), 'utf8')));
  await writeFile(join(root, 'index.html'), sections.join(''));
  console.log('Built index.html from partials/.');
}
