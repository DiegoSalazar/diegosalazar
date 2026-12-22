# Writing on diegosalazar.co

Keep drafts, outlines, notes and revisions outside this public repository, including branches, pull requests and issues. Diego reviews each complete article privately in chat. Wait for explicit approval for the specific version before uploading it anywhere public. A revision requires a fresh approval. Approval of the site or one post does not cover any other post.

## Publish one approved article

1. Start with the exact reviewed Markdown file. Use a short lowercase hyphenated slug. Keep its bytes unchanged. Confirm the title, body, links and code examples match the version Diego approved.
2. After approval, put the file at `posts/<slug>.md`. Add one object to the root `writing.json` array with `slug`, `date` (publication day, YYYY-MM-DD) and `sha256` (full lowercase digest of the approved file, from `shasum -a 256`). The digest detects changes. The approval itself happens privately.
3. Run `npm run test:writing` and `npm run build`. Check the article, index, feed and sitemap in dist. Commit the approved file and manifest together to master. Netlify builds the site. Confirm the live page and RSS entry.
4. To unlist an article, remove its manifest entry and redeploy. Git history and external copies may remain public.

Use one H1, a short plain-text first paragraph up to 280 characters, then paragraphs separated by blank lines. Supported formatting includes level-two headings, hyphen lists, block quotes, bold, inline code, fenced code without interior blank lines, and HTTPS links. HTML is escaped. No posts are auto-discovered. Never put drafts in src/assets because the portfolio build copies that directory into dist.
