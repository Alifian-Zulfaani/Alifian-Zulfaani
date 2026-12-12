import fs from 'node:fs';
import path from 'node:path';
import { THEMES, FONT_SANS, FONT_MONO, escapeXml } from './theme.mjs';

const USERNAME = process.env.GITHUB_USERNAME || 'Alifian-Zulfaani';
const TOKEN = process.env.GITHUB_TOKEN || '';
const ASSETS_DIR = path.resolve(process.cwd(), 'assets');

const LANG_COLORS = {
  TypeScript: '#3178c6',
  Vue: '#41b883',
  JavaScript: '#f1e05a',
  PHP: '#777bb4',
  HTML: '#e34c26',
  CSS: '#563d7c',
  Blade: '#f7523f',
  PLpgSQL: '#336791',
  Python: '#3572a5',
};

function getHeaders(extra = {}) {
  const headers = {
    'User-Agent': 'Alifian-Zulfaani-Profile-Telemetry',
    Accept: 'application/vnd.github+json',
    ...extra,
  };
  if (TOKEN) {
    headers.Authorization = `Bearer ${TOKEN}`;
  }
  return headers;
}

async function fetchJson(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: getHeaders(options.headers),
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} for ${url}`);
  }
  return res.json();
}

function computeStreaks(weeks) {
  if (!Array.isArray(weeks) || weeks.length === 0) return null;
  const days = weeks
    .flatMap((w) => w.contributionDays || [])
    .sort((a, b) => a.date.localeCompare(b.date));
  if (days.length === 0) return null;

  let longestStreak = 0;
  let running = 0;
  let activeDays = 0;

  for (const day of days) {
    if (day.contributionCount > 0) {
      activeDays += 1;
      running += 1;
      if (running > longestStreak) longestStreak = running;
    } else {
      running = 0;
    }
  }

  // Current streak (if today has 0 commits yet, allow yesterday as active end)
  let currentStreak = 0;
  let idx = days.length - 1;
  if (idx >= 0 && days[idx].contributionCount === 0) {
    idx -= 1;
  }
  while (idx >= 0 && days[idx].contributionCount > 0) {
    currentStreak += 1;
    idx -= 1;
  }

  return { currentStreak, longestStreak, activeDays };
}

async function fetchTelemetryData() {
  let user = null;
  let repos = [];
  let contributions = null;
  let streaks = null;

  if (TOKEN) {
    try {
      const query = `
        query($login: String!) {
          user(login: $login) {
            followers { totalCount }
            repositories(first: 100, ownerAffiliations: OWNER, isFork: false, orderBy: { field: PUSHED_AT, direction: DESC }) {
              totalCount
              nodes {
                name
                stargazerCount
                pushedAt
                primaryLanguage { name }
                languages(first: 6, orderBy: { field: SIZE, direction: DESC }) {
                  edges {
                    size
                    node { name }
                  }
                }
              }
            }
            contributionsCollection {
              totalCommitContributions
              totalPullRequestContributions
              totalIssueContributions
              contributionCalendar {
                totalContributions
                weeks {
                  contributionDays {
                    date
                    contributionCount
                  }
                }
              }
            }
          }
        }
      `;
      const gql = await fetchJson('https://api.github.com/graphql', {
        method: 'POST',
        body: JSON.stringify({ query, variables: { login: USERNAME } }),
      });
      const u = gql?.data?.user;
      if (u) {
        user = {
          publicRepos: u.repositories.totalCount,
          followers: u.followers.totalCount,
        };
        contributions = {
          totalContributions: u.contributionsCollection.contributionCalendar.totalContributions,
          totalCommits: u.contributionsCollection.totalCommitContributions,
          totalPRs: u.contributionsCollection.totalPullRequestContributions,
          totalIssues: u.contributionsCollection.totalIssueContributions,
        };
        streaks = computeStreaks(u.contributionsCollection.contributionCalendar.weeks);
        repos = u.repositories.nodes.map((r) => ({
          name: r.name,
          stars: r.stargazerCount,
          pushedAt: r.pushedAt,
          language: r.primaryLanguage?.name || 'Other',
          langEdges: r.languages?.edges || [],
        }));
      }
    } catch (err) {
      console.warn('GraphQL telemetry fallback to REST:', err.message);
    }
  }

  if (!user) {
    const restUser = await fetchJson(`https://api.github.com/users/${USERNAME}`);
    const restRepos = await fetchJson(`https://api.github.com/users/${USERNAME}/repos?per_page=100&sort=pushed`);
    const ownRepos = restRepos.filter((r) => !r.fork);
    const langMaps = await Promise.all(
      ownRepos.map(async (r) => {
        try {
          const langs = await fetchJson(r.languages_url);
          return Object.entries(langs).map(([name, size]) => ({ size, node: { name } }));
        } catch {
          return r.language ? [{ size: 1, node: { name: r.language } }] : [];
        }
      }),
    );
    user = {
      publicRepos: restUser.public_repos ?? 0,
      followers: restUser.followers ?? 0,
    };
    repos = ownRepos.map((r, i) => ({
      name: r.name,
      stars: r.stargazers_count ?? 0,
      pushedAt: r.pushed_at,
      language: r.language || 'Other',
      langEdges: langMaps[i],
    }));
  }

  const totalStars = repos.reduce((acc, r) => acc + r.stars, 0);

  const langBytes = new Map();
  for (const repo of repos) {
    for (const edge of repo.langEdges) {
      const name = edge.node?.name;
      if (!name) continue;
      langBytes.set(name, (langBytes.get(name) || 0) + edge.size);
    }
  }
  const totalBytes = [...langBytes.values()].reduce((a, b) => a + b, 0) || 1;
  const topLanguages = [...langBytes.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, bytes]) => ({
      name,
      pct: Math.max(1, Math.round((bytes / totalBytes) * 100)),
      color: LANG_COLORS[name] || '#8b949e',
    }));

  return {
    user,
    totalStars,
    contributions,
    streaks,
    topLanguages,
    syncedAt: new Date().toISOString().slice(0, 10),
  };
}

function renderStatsSvg(data, mode) {
  const t = THEMES[mode];
  const width = 960;
  const height = 215;

  // Left card: Clean GitHub Stats & Streaks (490px wide)
  // Right card: Most Used Languages (452px wide)
  const leftRows = data.contributions
    ? [
        { label: 'Total Contributions (1Y)', val: `${data.contributions.totalContributions}`, color: t.accentGreen },
        { label: 'Commits (Past 12M)', val: `${data.contributions.totalCommits}`, color: t.accent },
        { label: 'Longest Streak', val: `${data.streaks?.longestStreak ?? 0} days`, color: t.accentAmber },
        { label: 'Pull Requests & Stars', val: `${data.contributions.totalPRs} PRs · ${data.totalStars} ★`, color: t.accentPurple },
        { label: 'Public Repositories', val: `${data.user.publicRepos} repos`, color: t.accentRose },
      ]
    : [
        { label: 'Public Repositories', val: `${data.user.publicRepos} repos`, color: t.accent },
        { label: 'Total Stars Earned', val: `${data.totalStars} ★`, color: t.accentAmber },
        { label: 'GitHub Followers', val: `${data.user.followers}`, color: t.accentGreen },
        { label: 'Primary Stack', val: 'TS · Vue · React', color: t.accentPurple },
        { label: 'Last Synced', val: data.syncedAt, color: t.textSecondary },
      ];

  const statRowXml = leftRows
    .map((r, idx) => {
      const y = 68 + idx * 27;
      return `
      <g transform="translate(24, ${y})">
        <circle cx="5" cy="-4" r="3.5" fill="${r.color}" />
        <text x="18" y="0" font-family="${FONT_SANS}" font-size="13" font-weight="500" fill="${t.textSecondary}">${escapeXml(r.label)}</text>
        <text x="310" y="0" text-anchor="end" font-family="${FONT_MONO}" font-size="13" font-weight="700" fill="${t.textPrimary}">${escapeXml(r.val)}</text>
      </g>`;
    })
    .join('');

  // Ring indicator on left card right side
  const ringMain = data.contributions ? `${data.contributions.totalCommits}` : `${data.user.publicRepos}`;
  const ringSub = data.contributions ? 'COMMITS' : 'REPOS';
  const streakLabel = data.streaks ? `Streak: ${data.streaks.currentStreak}d` : `Sync: ${data.syncedAt}`;

  // Language bars on right card
  const barWidth = 404;
  let barX = 0;
  const barSegments = data.topLanguages
    .map((lang) => {
      const segW = Math.max(Math.round((lang.pct / 100) * barWidth), 6);
      const rect = `<rect x="${barX}" y="0" width="${segW}" height="9" fill="${lang.color}" />`;
      barX += segW;
      return rect;
    })
    .join('');

  const langList = data.topLanguages
    .map((lang, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = 532 + col * 206;
      const y = 108 + row * 28;
      return `
      <g transform="translate(${x}, ${y})">
        <circle cx="5" cy="-4" r="4.5" fill="${lang.color}" />
        <text x="17" y="0" font-family="${FONT_SANS}" font-size="12.5" font-weight="600" fill="${t.textPrimary}">${escapeXml(lang.name)}</text>
        <text x="186" y="0" text-anchor="end" font-family="${FONT_MONO}" font-size="12" fill="${t.textSecondary}">${lang.pct}%</text>
      </g>`;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="GitHub Commit Stats and Top Languages">
  <defs>
    <clipPath id="langClip-${mode}">
      <rect x="0" y="0" width="${barWidth}" height="9" rx="4.5" />
    </clipPath>
  </defs>

  <!-- Left Card: GitHub Stats -->
  <rect x="0.5" y="0.5" width="491" height="214" rx="10" fill="${t.cardBg}" stroke="${t.border}" stroke-width="1" />
  <text x="24" y="34" font-family="${FONT_SANS}" font-size="16" font-weight="700" fill="${t.accent}">GitHub Stats &amp; Commits</text>
  <text x="468" y="33" text-anchor="end" font-family="${FONT_MONO}" font-size="10.5" fill="${t.textMuted}">${escapeXml(data.syncedAt)}</text>

  ${statRowXml}

  <!-- Clean Circular Metric Ring -->
  <g transform="translate(414, 118)">
    <circle cx="0" cy="0" r="38" fill="none" stroke="${t.trackBg}" stroke-width="6" />
    <circle cx="0" cy="0" r="38" fill="none" stroke="${t.accentGreen}" stroke-width="6" stroke-dasharray="195 240" stroke-linecap="round" transform="rotate(-90)" />
    <text x="0" y="4" text-anchor="middle" font-family="${FONT_SANS}" font-size="20" font-weight="800" fill="${t.textPrimary}">${escapeXml(ringMain)}</text>
    <text x="0" y="20" text-anchor="middle" font-family="${FONT_MONO}" font-size="8.5" font-weight="700" fill="${t.textSecondary}">${ringSub}</text>
    <text x="0" y="57" text-anchor="middle" font-family="${FONT_MONO}" font-size="10" fill="${t.textMuted}">${escapeXml(streakLabel)}</text>
  </g>

  <!-- Right Card: Most Used Languages -->
  <rect x="508.5" y="0.5" width="451" height="214" rx="10" fill="${t.cardBg}" stroke="${t.border}" stroke-width="1" />
  <text x="532" y="34" font-family="${FONT_SANS}" font-size="16" font-weight="700" fill="${t.accent}">Most Used Languages</text>
  <text x="936" y="33" text-anchor="end" font-family="${FONT_MONO}" font-size="10.5" fill="${t.textMuted}">Public Repos</text>

  <g transform="translate(532, 62)" clip-path="url(#langClip-${mode})">
    <rect width="${barWidth}" height="9" rx="4.5" fill="${t.trackBg}" />
    ${barSegments}
  </g>

  ${langList}

  <text x="532" y="192" font-family="${FONT_MONO}" font-size="10.5" fill="${t.textMuted}">Computed from Linguist bytes · Auto-updated via GitHub Actions</text>
</svg>`;
}

async function main() {
  fs.mkdirSync(ASSETS_DIR, { recursive: true });
  const data = await fetchTelemetryData();
  for (const mode of ['dark', 'light']) {
    fs.writeFileSync(path.join(ASSETS_DIR, `stats-${mode}.svg`), renderStatsSvg(data, mode), 'utf8');
  }
  console.log(`Generated stats SVGs for ${USERNAME} (${data.user.publicRepos} public repos, synced ${data.syncedAt}).`);
}

main().catch((err) => {
  console.error('Failed to generate stats SVGs:', err);
  process.exit(1);
});
