import { home, sections } from './script.js'

// The whole site as markdown, for AI agents and chatbots: every word and link in script.js, each section under its
// address. Few of them run JavaScript, so the build writes it into the HTML itself (vite.config.js).
const SITE = 'https://sirnosh.github.io/portfolio/'
const list = (links) => links?.map(([label, url]) => `[${label}](${url})`).join(' · ')

const row = ({ name, when, status, line, what, links }) => [`### ${name}`, `${when} (${status})`, `**${line}**`, what, list(links)]
const entry = ({ name, what, links, note }) => `- **${name}** ${list(links) ?? (note ? `(${note})` : '')}`.trimEnd() + `\n  ${what}`

export const markdown = [
  '# Dev Vyas',
  `> All the text and links of ${SITE} on one page, for AI agents, LLMs and chatbots. As a plain file: ${SITE}llms.txt`,
  home.headline,
  home.note,
  list(home.links),
  `## ${home.about.title}`,
  ...home.about.lines,
  ...sections.flatMap(({ id, title, headline, links, rows = [], index }) => [
    `## ${title}`,
    `${SITE}${id}/`,
    headline,
    list(links),
    ...rows.flatMap(row),
    index && '### In brief',
    index?.map(entry).join('\n'),
  ]),
].filter(Boolean).join('\n\n').replaceAll('\u00a0', ' ') + '\n'
