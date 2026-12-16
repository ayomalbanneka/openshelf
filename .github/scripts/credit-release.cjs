// Credits the people behind a release.
//
// release-please writes the changelog from commit messages, so a release says
// what changed but not who changed it. This script runs after a release is
// published and rewrites its notes:
//
//   * every changelog line gets "by @author in #PR"
//   * fixes scoped `security` (fix(security): ...) or labelled `security` move
//     to a Security section at the top, so they can't hide among bug fixes
//   * a Contributors section lists everyone, and marks first contributions
//
// Then it comments on each shipped PR, and on the issues those PRs closed, with
// a link to the release. The existing "PR merged" comment says a change will be
// in the next release; this is the comment that says it now is.
//
// Running it twice on the same release is safe: a marker in the notes stops the
// second run, and PR comments are skipped if one for this tag already exists.

const MARKER = '<!-- credited-by-workflow -->';
const SHA_IN_LINE = /\/commit\/([0-9a-f]{40})\)/;
const CLOSING = /(?:close[sd]?|fix(?:e[sd])?|resolve[sd]?)\s*#(\d+)/gi;

/** A PR that is a branch-to-branch merge, not someone's change. */
function isPlumbing(pr) {
  const head = pr.head?.ref ?? '';
  return head === 'develop' || head === 'main' || head.startsWith('release-please--');
}

/** dependabot[bot] -> dependabot, so the mention links to the app. */
function mention(login) {
  return '@' + login.replace(/\[bot\]$/, '');
}

module.exports = async function creditRelease({ github, context, core, tag, dryRun = false }) {
  const { owner, repo } = context.repo;

  const { data: release } = await github.rest.repos.getReleaseByTag({ owner, repo, tag });
  const body = release.body ?? '';
  if (body.includes(MARKER)) {
    core.info(`${tag} is already credited; nothing to do.`);
    return;
  }

  // The previous published release, to tell first-time contributors apart.
  const releases = await github.paginate(github.rest.repos.listReleases, {
    owner,
    repo,
    per_page: 100,
  });
  const previous = releases
    .filter((r) => !r.draft && r.tag_name !== tag && new Date(r.created_at) < new Date(release.created_at))
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))[0];

  const cache = new Map(); // sha -> { pr, authors }
  async function lookup(sha) {
    if (cache.has(sha)) return cache.get(sha);
    const { data: prs } = await github.rest.repos.listPullRequestsAssociatedWithCommit({
      owner,
      repo,
      commit_sha: sha,
    });
    const pr = prs.find((p) => p.merged_at && !isPlumbing(p)) ?? null;
    const authors = new Set();
    if (pr) authors.add(pr.user.login);
    // Commits pushed straight to develop have no PR of their own, and a PR can
    // carry someone else's commit: credit the commit's author as well.
    const { data: commit } = await github.rest.repos.getCommit({ owner, repo, ref: sha });
    if (commit.author?.login) authors.add(commit.author.login);
    const info = { pr, authors: [...authors] };
    cache.set(sha, info);
    return info;
  }

  // Walk the notes. Bullet lines carry a commit link; credit them, and pull
  // security entries out into their own list.
  const out = [];
  const security = [];
  const contributors = new Set();
  const shipped = new Map(); // PR number -> PR

  for (const line of body.split('\n')) {
    const sha = line.startsWith('* ') ? line.match(SHA_IN_LINE)?.[1] : null;
    if (!sha) {
      out.push(line);
      continue;
    }
    const { pr, authors } = await lookup(sha);
    authors.forEach((a) => contributors.add(a));
    if (pr) shipped.set(pr.number, pr);

    const who = authors.length ? ` by ${authors.map(mention).join(', ')}` : '';
    const where = pr ? ` in #${pr.number}` : '';
    const credited = `${line}${who}${where}`;

    const isSecurity =
      /^\* \*\*security:\*\*/i.test(line) || pr?.labels?.some((l) => l.name === 'security');
    (isSecurity ? security : out).push(credited);
  }

  // Release-please may leave a section heading with nothing under it once its
  // security lines have moved; drop headings that are now empty.
  const cleaned = out.filter((line, i) => {
    if (!line.startsWith('### ')) return true;
    const next = out.slice(i + 1).find((l) => l.trim() !== '');
    return next !== undefined && !next.startsWith('#');
  });

  // First contributions: no commits by this person before the previous release.
  const firsts = [];
  if (previous) {
    for (const login of contributors) {
      if (login.endsWith('[bot]')) continue;
      const { data } = await github.rest.repos.listCommits({
        owner,
        repo,
        author: login,
        until: previous.created_at,
        per_page: 1,
      });
      if (data.length === 0) firsts.push(login);
    }
  }

  const sections = [];
  if (security.length) {
    sections.push('### 🔒 Security', '', ...security, '');
  }
  const humans = [...contributors]
    .filter((login) => !login.endsWith('[bot]'))
    .sort((a, b) => a.localeCompare(b));
  const credits = [];
  if (humans.length) {
    credits.push('### 🙌 Contributors', '', `Thanks to ${humans.map(mention).join(', ')}.`);
    if (firsts.length) {
      credits.push('', `First contribution: ${firsts.map(mention).join(', ')}. Welcome!`);
    }
    credits.push('');
  }

  // Security goes straight after the version heading; credits go at the end.
  const headingEnd = cleaned.findIndex((l) => l.startsWith('## ') || l.startsWith('# '));
  const insertAt = headingEnd === -1 ? 0 : headingEnd + 1;
  const newBody = [
    ...cleaned.slice(0, insertAt),
    ...(sections.length ? ['', ...sections] : []),
    ...cleaned.slice(insertAt),
    '',
    ...credits,
    MARKER,
  ]
    .join('\n')
    .replace(/\n{3,}/g, '\n\n');

  if (dryRun) {
    core.info(newBody);
  } else {
    await github.rest.repos.updateRelease({ owner, repo, release_id: release.id, body: newBody });
    core.info(`Credited ${humans.length} contributor(s) on ${tag}.`);
  }

  // Tell each shipped PR, and the issues it closed, that it is out.
  const link = `[${tag}](${release.html_url})`;
  async function notify(number, text) {
    const comments = await github.paginate(github.rest.issues.listComments, {
      owner,
      repo,
      issue_number: number,
      per_page: 100,
    });
    if (comments.some((c) => c.body?.includes(`<!-- shipped:${tag} -->`))) return;
    if (dryRun) return core.info(`#${number}: ${text}`);
    try {
      await github.rest.issues.createComment({
        owner,
        repo,
        issue_number: number,
        body: `${text}\n\n<!-- shipped:${tag} -->`,
      });
    } catch (e) {
      core.warning(`Could not comment on #${number}: ${e.message}`);
    }
  }

  const issuesDone = new Set();
  for (const pr of shipped.values()) {
    await notify(pr.number, `🚀 Shipped in ${link}. Thanks ${mention(pr.user.login)}!`);
    for (const m of (pr.body ?? '').matchAll(CLOSING)) {
      const issue = Number(m[1]);
      if (issuesDone.has(issue) || shipped.has(issue)) continue;
      issuesDone.add(issue);
      await notify(issue, `🚀 This is out in ${link} (via #${pr.number}).`);
    }
  }

  core.summary
    .addHeading(`Credited ${tag}`)
    .addRaw(
      `${humans.length} contributor(s), ${security.length} security fix(es), ${shipped.size} PR(s) notified.`
    )
    .write();
};
