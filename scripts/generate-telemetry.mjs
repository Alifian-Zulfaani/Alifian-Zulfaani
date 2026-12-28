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

const LEVEL_MAP = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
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

function computeStreaks(days) {
  if (!Array.isArray(days) || days.length === 0) {
    return { currentStreak: 0, longestStreak: 0, activeDays: 0 };
  }
  const sorted = [...days].sort((a, b) => a.date.localeCompare(b.date));
  let longestStreak = 0;
  let running = 0;
  let activeDays = 0;

  for (const day of sorted) {
    if (day.active) {
      activeDays += 1;
      running += 1;
      if (running > longestStreak) longestStreak = running;
    } else {
      running = 0;
    }
  }

  let currentStreak = 0;
  let idx = sorted.length - 1;
  if (idx >= 0 && !sorted[idx].active) {
    idx -= 1;
  }
  while (idx >= 0 && sorted[idx].active) {
    currentStreak += 1;
    idx -= 1;
  }

  return { currentStreak, longestStreak, activeDays };
}

function buildWeeksFromDays(days) {
  const sorted = [...days].sort((a, b) => a.date.localeCompare(b.date));
  const weeks = [];
  let currentWeek = [];
  for (const day of sorted) {
    const dow = new Date(`${day.date}T00:00:00Z`).getUTCDay();
    if (dow === 0 && currentWeek.length > 0) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
    currentWeek.push({ dow, level: day.level });
  }
  if (currentWeek.length > 0) {
    weeks.push(currentWeek);
  }
  return weeks.slice(-53);
}

async function fetchPublicCalendar() {
  try {
    const res = await fetch(`https://github.com/users/${USERNAME}/contributions`, {
      headers: { 'User-Agent': 'Alifian-Zulfaani-Profile-Telemetry' },
    });
    if (!res.ok) return null;
    const html = await res.text();
    const matches = [...html.matchAll(/data-date="(\d{4}-\d{2}-\d{2})"[^>]*data-level="(\d)"/g)];
    if (matches.length === 0) return null;

    const days = matches.map((m) => {
      const level = Number(m[2]);
      return {
        date: m[1],
        level,
        active: level > 0,
      };
    });

    const totalMatch = html.match(/([\d,]+)\s+contributions?\s+in the last year/i);
    const totalContributions = totalMatch ? Number(totalMatch[1].replace(/,/g, '')) : null;
    return {
      totalContributions,
      streaks: computeStreaks(days),
      weeks: buildWeeksFromDays(days),
    };
  } catch {
    return null;
  }
}

async function fetchTelemetryData() {
  let user = null;
  let repos = [];
  let contributions = null;
  let streaks = null;
  let weeks = [];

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
              contributionCalendar {
                totalContributions
                weeks {
                  contributionDays {
                    date
                    contributionCount
                    contributionLevel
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
        const calWeeks = u.contributionsCollection.contributionCalendar.weeks || [];
        const flatDays = calWeeks.flatMap((w) =>
          (w.contributionDays || []).map((d) => ({
            date: d.date,
            level: LEVEL_MAP[d.contributionLevel] ?? (d.contributionCount > 0 ? 1 : 0),
            active: d.contributionCount > 0,
          })),
        );
        contributions = {
          totalContributions: u.contributionsCollection.contributionCalendar.totalContributions,
          totalCommits: u.contributionsCollection.totalCommitContributions,
          totalPRs: u.contributionsCollection.totalPullRequestContributions,
        };
        streaks = computeStreaks(flatDays);
        weeks = calWeeks.slice(-53).map((w) =>
          (w.contributionDays || []).map((d) => ({
            dow: new Date(`${d.date}T00:00:00Z`).getUTCDay(),
            level: LEVEL_MAP[d.contributionLevel] ?? (d.contributionCount > 0 ? 1 : 0),
          })),
        );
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
    const [restUser, restRepos, pubCal] = await Promise.all([
      fetchJson(`https://api.github.com/users/${USERNAME}`),
      fetchJson(`https://api.github.com/users/${USERNAME}/repos?per_page=100&sort=pushed`),
      fetchPublicCalendar(),
    ]);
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
    if (pubCal) {
      contributions = {
        totalContributions: pubCal.totalContributions ?? 0,
        totalCommits: null,
        totalPRs: null,
      };
      streaks = pubCal.streaks;
      weeks = pubCal.weeks;
    }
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
    weeks,
    topLanguages,
    syncedAt: new Date().toISOString().slice(0, 10),
  };
}

function renderStatsSvg(data, mode) {
  const t = THEMES[mode];
  const width = 960;
  const height = 240;

  const hasExactCommits = data.contributions && data.contributions.totalCommits !== null;
  const contribTotal = data.contributions?.totalContributions ?? 0;

  const leftRows = [
    {
      label: 'Contributions (Past 1Y)',
      val: `${contribTotal}`,
      color: t.accentGreen,
    },
    hasExactCommits
      ? {
          label: 'Commits & PRs (12M)',
          val: `${data.contributions.totalCommits} commits · ${data.contributions.totalPRs} PRs`,
          color: t.accent,
        }
      : {
          label: 'Active Days (Past 1Y)',
          val: `${data.streaks?.activeDays ?? 0} days`,
          color: t.accent,
        },
    {
      label: 'Contribution Streak',
      val: `${data.streaks?.currentStreak ?? 0}d now · ${data.streaks?.longestStreak ?? 0}d max`,
      color: t.accentAmber,
    },
    {
      label: 'Public Repositories',
      val: `${data.user.publicRepos} repos`,
      color: t.accentSky,
    },
    {
      label: 'Stars & Followers',
      val: `${data.totalStars} ★ · ${data.user.followers} followers`,
      color: t.accentRose,
    },
  ];

  const statRowXml = leftRows
    .map((r, idx) => {
      const y = 70 + idx * 29;
      return `
      <g transform="translate(24, ${y})">
        <circle cx="5" cy="-4" r="3.5" fill="${r.color}" />
        <text x="18" y="0" font-family="${FONT_SANS}" font-size="12.5" font-weight="500" fill="${t.textSecondary}">${escapeXml(r.label)}</text>
        <text x="318" y="0" text-anchor="end" font-family="${FONT_MONO}" font-size="12" font-weight="700" fill="${t.textPrimary}">${escapeXml(r.val)}</text>
      </g>`;
    })
    .join('');

  const ringVal = hasExactCommits ? `${data.contributions.totalCommits}` : `${contribTotal}`;
  const ringLabel = hasExactCommits ? 'COMMITS' : 'CONTRIBS';
  const streakFoot = data.streaks ? `Max streak: ${data.streaks.longestStreak}d` : data.syncedAt;

  // Right card: Languages + Compact 52-week Heatmap
  const barWidth = 412;
  let barX = 0;
  const barSegments = data.topLanguages
    .map((lang) => {
      const segW = Math.max(Math.round((lang.pct / 100) * barWidth), 6);
      const rect = `<rect x="${barX}" y="0" width="${segW}" height="8" fill="${lang.color}" />`;
      barX += segW;
      return rect;
    })
    .join('');

  const langList = data.topLanguages
    .map((lang, idx) => {
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const x = 522 + col * 140;
      const y = 86 + row * 24;
      return `
      <g transform="translate(${x}, ${y})">
        <circle cx="4.5" cy="-4" r="4" fill="${lang.color}" />
        <text x="14" y="0" font-family="${FONT_SANS}" font-size="11.5" font-weight="600" fill="${t.textPrimary}">${escapeXml(lang.name)}</text>
        <text x="128" y="0" text-anchor="end" font-family="${FONT_MONO}" font-size="11" fill="${t.textSecondary}">${lang.pct}%</text>
      </g>`;
    })
    .join('');

  // Compact 52-week contribution heatmap grid
  const weeks = data.weeks || [];
  const startX = 522;
  const startY = 158;
  const pitchX = 7.8;
  const pitchY = 7.8;
  const cellSize = 5.8;
  const heatmapCells = weeks
    .map((week, wIdx) =>
      week
        .map((day) => {
          const cx = (startX + wIdx * pitchX).toFixed(1);
          const cy = (startY + day.dow * pitchY).toFixed(1);
          const fill = t.heatLevels[day.level] || t.heatLevels[0];
          return `<rect x="${cx}" y="${cy}" width="${cellSize}" height="${cellSize}" rx="1.4" fill="${fill}" />`;
        })
        .join(''),
    )
    .join('');

  const legendSquares = t.heatLevels
    .map((c, i) => `<rect x="${858 + i * 9}" y="139" width="6.5" height="6.5" rx="1.5" fill="${c}" />`)
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="GitHub Activity, Languages, and 52-Week Heatmap">
  <defs>
    <clipPath id="langClip-${mode}">
      <rect x="0" y="0" width="${barWidth}" height="8" rx="4" />
    </clipPath>
  </defs>

  <!-- Left Card: GitHub Activity & Commits -->
  <rect x="0.5" y="0.5" width="481" height="239" rx="10" fill="${t.cardBg}" stroke="${t.border}" stroke-width="1" />
  <text x="24" y="34" font-family="${FONT_SANS}" font-size="15.5" font-weight="700" fill="${t.accent}">GitHub Activity &amp; Streaks</text>
  <text x="458" y="33" text-anchor="end" font-family="${FONT_MONO}" font-size="10.5" fill="${t.textMuted}">${escapeXml(data.syncedAt)}</text>

  ${statRowXml}

  <!-- Circular Ring Indicator -->
  <g transform="translate(405, 126)">
    <circle cx="0" cy="0" r="38" fill="none" stroke="${t.trackBg}" stroke-width="6" />
    <circle cx="0" cy="0" r="38" fill="none" stroke="${t.accent}" stroke-width="6" stroke-dasharray="198 240" stroke-linecap="round" transform="rotate(-90)" />
    <text x="0" y="4" text-anchor="middle" font-family="${FONT_SANS}" font-size="20" font-weight="800" fill="${t.textPrimary}">${escapeXml(ringVal)}</text>
    <text x="0" y="19" text-anchor="middle" font-family="${FONT_MONO}" font-size="8.5" font-weight="700" fill="${t.textSecondary}">${ringLabel}</text>
    <text x="0" y="57" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.5" fill="${t.textMuted}">${escapeXml(streakFoot)}</text>
  </g>

  <text x="24" y="222" font-family="${FONT_MONO}" font-size="10" fill="${t.textMuted}">Private GitLab enterprise work excluded from GitHub counts</text>

  <!-- Right Card: Languages & Compact 52-Week Activity -->
  <rect x="498.5" y="0.5" width="461" height="239" rx="10" fill="${t.cardBg}" stroke="${t.border}" stroke-width="1" />
  <text x="522" y="34" font-family="${FONT_SANS}" font-size="15.5" font-weight="700" fill="${t.accent}">Languages &amp; Yearly Pulse</text>
  <text x="934" y="33" text-anchor="end" font-family="${FONT_MONO}" font-size="10.5" fill="${t.textMuted}">Public Repos</text>

  <g transform="translate(522, 54)" clip-path="url(#langClip-${mode})">
    <rect width="${barWidth}" height="8" rx="4" fill="${t.trackBg}" />
    ${barSegments}
  </g>

  ${langList}

  <line x1="522" y1="124" x2="934" y2="124" stroke="${t.border}" stroke-width="1" />

  <text x="522" y="146" font-family="${FONT_MONO}" font-size="10" font-weight="700" fill="${t.textSecondary}">52-WEEK CONTRIBUTION HEATMAP</text>
  <text x="852" y="145" text-anchor="end" font-family="${FONT_MONO}" font-size="9.5" fill="${t.textMuted}">Less</text>
  ${legendSquares}
  <text x="934" y="145" text-anchor="end" font-family="${FONT_MONO}" font-size="9.5" fill="${t.textMuted}">More</text>

  ${heatmapCells}

  <text x="522" y="225" font-family="${FONT_MONO}" font-size="10" fill="${t.textMuted}">Auto-synced daily via GitHub Actions</text>
</svg>`;
}

async function main() {
  fs.mkdirSync(ASSETS_DIR, { recursive: true });
  const data = await fetchTelemetryData();
  for (const mode of ['dark', 'light']) {
    fs.writeFileSync(path.join(ASSETS_DIR, `stats-${mode}.svg`), renderStatsSvg(data, mode), 'utf8');
  }
  console.log(`Generated compact stats + heatmap SVGs for ${USERNAME} (${data.contributions?.totalContributions ?? 0} contribs, synced ${data.syncedAt}).`);
}

main().catch((err) => {
  console.error('Failed to generate stats SVGs:', err);
  process.exit(1);
});
