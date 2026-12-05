import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const monorepoRoot = path.resolve(__dirname, "..");

// Determine app directory from command line arg or current working directory
const inputArg = process.argv[2];
let appRoot;

if (inputArg) {
  if (path.isAbsolute(inputArg)) {
    appRoot = inputArg;
  } else if (inputArg.startsWith("apps/")) {
    appRoot = path.resolve(monorepoRoot, inputArg);
  } else {
    appRoot = path.resolve(monorepoRoot, "apps", inputArg);
  }
} else {
  appRoot = process.cwd();
}

const appSlug = path.basename(appRoot);
const nxConfigPath = path.join(appRoot, "nx.config.json");
const publicDirPath = path.join(appRoot, "public");
const outputPath = path.join(publicDirPath, "site-manifest.json");
const defaultMaxManifestBytes = 1024 * 1024;

const appDefaultNames = {
  nx: "NX°",
};

function parseFrontmatter(rawMarkdown) {
  const match = rawMarkdown.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  if (!match) return {};

  return Object.fromEntries(
    match[1].split(/\r?\n/).flatMap((line) => {
      const colonIndex = line.indexOf(":");
      if (colonIndex === -1) return [];

      const key = line.slice(0, colonIndex).trim();
      const rawValue = line.slice(colonIndex + 1).trim();
      if (!key || !rawValue) return [[key, rawValue]];
      if (key === "tags") {
        const tagValue = rawValue.replace(/^\[|\]$/g, "");
        return [[key, tagValue.split(",").map((tag) => tag.trim().replace(/^['"]|['"]$/g, "")).filter(Boolean)]];
      }

      try {
        return [[key, JSON.parse(rawValue)]];
      } catch {
        const value = rawValue.replace(/^['"]|['"]$/g, "");
        const numberValue = Number(value);
        return [[key, value !== "" && Number.isFinite(numberValue) ? numberValue : value]];
      }
    }),
  );
}

function getMarkdownBody(rawMarkdown) {
  return rawMarkdown.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, "");
}

function getMarkdownFiles(dir, baseDir = dir) {
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((entry) => {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) return getMarkdownFiles(fullPath, baseDir);
      return entry.name.endsWith(".md") ? [path.relative(baseDir, fullPath)] : [];
    })
    .sort();
}

function getMarkdownManifest(appRoot) {
  const markdownRoot = path.join(appRoot, "public", "md");
  if (!fs.existsSync(markdownRoot)) return { directory: "public/md", count: 0, bytes: 0, tags: [], docs: [] };

  const docs = getMarkdownFiles(markdownRoot).flatMap((relativePath) => {
    const markdown = fs.readFileSync(path.join(markdownRoot, relativePath), "utf-8");
    const slug = relativePath.replace(/\\/g, "/").replace(/\.md$/, "");
    const frontmatter = parseFrontmatter(markdown);

    if (frontmatter.unlisted === true || frontmatter.unlisted === "true") {
      return [];
    }

    return [
      {
        path: `md/${relativePath.replace(/\\/g, "/")}`,
        slug: slug.endsWith("/index") ? slug.slice(0, -6) || "/" : slug,
        frontmatter,
        markdown: getMarkdownBody(markdown),
      },
    ];
  });

  const tags = new Map();
  for (const doc of docs) {
    const docTags = Array.isArray(doc.frontmatter.tags) ? new Set(doc.frontmatter.tags) : [];
    for (const tag of docTags) {
      if (!tags.has(tag)) tags.set(tag, []);
      tags.get(tag).push(doc.slug);
    }
  }

  const tagIndex = Array.from(tags.entries())
    .sort(([left, leftDocs], [right, rightDocs]) => rightDocs.length - leftDocs.length || left.localeCompare(right))
    .map(([name, matchingDocs]) => ({
      name,
      count: matchingDocs.length,
      docs: matchingDocs,
    }));

  return {
    directory: "public/md",
    count: docs.length,
    bytes: Buffer.byteLength(docs.map((doc) => doc.markdown).join(""), "utf-8"),
    tags: tagIndex,
    docs,
  };
}

function getMaxManifestBytes() {
  const configuredValue = process.env.SITE_MANIFEST_MAX_BYTES;
  if (!configuredValue) return defaultMaxManifestBytes;

  const maxBytes = Number(configuredValue);
  if (!Number.isInteger(maxBytes) || maxBytes <= 0) {
    throw new Error("SITE_MANIFEST_MAX_BYTES must be a positive integer.");
  }
  return maxBytes;
}

function buildManifest(appRoot, rawConfig) {
  return {
    ...rawConfig,
    content: getMarkdownManifest(appRoot),
  };
}

if (fs.existsSync(nxConfigPath)) {
  const rawConfig = JSON.parse(fs.readFileSync(nxConfigPath, "utf-8"));
  const defaultName = appDefaultNames[appSlug] || `${appSlug.charAt(0).toUpperCase() + appSlug.slice(1)}°`;
  const manifest = buildManifest(appRoot, { ...rawConfig, name: rawConfig.name || defaultName });
  const maxManifestBytes = getMaxManifestBytes();
  const serializedManifest = JSON.stringify(manifest, null, 2);
  const manifestBytes = Buffer.byteLength(serializedManifest, "utf-8");

  if (manifestBytes > maxManifestBytes) {
    throw new Error(
      `[Manifest] Output is ${manifestBytes} bytes, exceeding SITE_MANIFEST_MAX_BYTES=${maxManifestBytes}.`,
    );
  }

  if (!fs.existsSync(publicDirPath)) {
    fs.mkdirSync(publicDirPath, { recursive: true });
  }

  fs.writeFileSync(outputPath, `${serializedManifest}\n`);
  console.log(
    `[Manifest] Physical manifest generated at ${path.relative(monorepoRoot, outputPath)} (${manifestBytes} bytes, ${manifest.content.count} markdown files)`,
  );
} else {
  console.warn(`[Manifest] Warning: ${nxConfigPath} does not exist. Skipped manifest generation.`);
}
