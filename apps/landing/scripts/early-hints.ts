/**
 * Early Hints — 프리렌더 HTML 마다 `Link: rel=preload` 헤더를 `_headers` 에 싣는다.
 *
 * 왜: Cloudflare Early Hints(존 설정 on)는 HTML 응답의 `Link` 헤더를 보고 103 을 보낸다.
 * 프리렌더 페이지는 워커를 거치지 않는 정적 자산이라 헤더를 붙일 곳이 `_headers` 뿐이다.
 * 그런데 preload 대상(Astro 의 `/_astro/*.css` · 폰트 생성기의 해시 이름)은 빌드마다 이름이 바뀐다 —
 * 손으로 적으면 다음 빌드에 낡는다. 그래서 빌드 직후 **실제 HTML 을 읽어** 만든다.
 *
 * 무엇을: 각 HTML 의 `<link rel="stylesheet">`(같은 출처) 와 `<link rel="preload" as="font">` 만.
 * 404.html 은 뺀다(103 은 200 응답에만 의미가 있다).
 *
 * 멱등: 표지 사이 블록을 통째로 다시 쓴다. HTML 이 0개면 판정 불능으로 exit 2 —
 * «아무 헤더도 안 만들었다» 를 성공으로 넘기지 않는다.
 */
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const CLIENT = fileURLToPath(new URL("../dist/client", import.meta.url));
const HEADERS = join(CLIENT, "_headers");
const BEGIN = "# >>> early-hints (scripts/early-hints.ts) — 빌드 생성물";
const END = "# <<< early-hints";

function htmlFiles(dir: string): string[] {
	const out: string[] = [];
	for (const name of readdirSync(dir)) {
		const full = join(dir, name);
		if (statSync(full).isDirectory()) out.push(...htmlFiles(full));
		else if (name.endsWith(".html")) out.push(full);
	}
	return out;
}

/** dist/client 상대 경로 → 요청 경로. `index.html` → `/`, `contact.html` → `/contact`. */
function routeOf(rel: string): string | null {
	const path = rel.split(sep).join("/");
	if (path === "404.html") return null;
	if (path === "index.html") return "/";
	if (path.endsWith("/index.html")) return `/${path.slice(0, -"/index.html".length)}/`;
	return `/${path.slice(0, -".html".length)}`;
}

function attr(tag: string, name: string): string | null {
	const m = tag.match(new RegExp(`\\s${name}=("([^"]*)"|'([^']*)'|([^\\s>]+))`, "i"));
	return m ? (m[2] ?? m[3] ?? m[4] ?? "") : null;
}

/** HTML 한 장에서 preload 할 것. 같은 출처(`/` 로 시작, `//` 아님)만. */
function linksOf(html: string): string[] {
	const links: string[] = [];
	for (const tag of html.match(/<link\b[^>]*>/gi) ?? []) {
		const rel = attr(tag, "rel")?.toLowerCase();
		const href = attr(tag, "href");
		if (!href?.startsWith("/") || href.startsWith("//")) continue;
		if (rel === "stylesheet") links.push(`<${href}>; rel=preload; as=style`);
		else if (rel === "preload" && attr(tag, "as") === "font") {
			links.push(`<${href}>; rel=preload; as=font; type="font/woff2"; crossorigin`);
		}
	}
	return [...new Set(links)];
}

function main(): number {
	if (!existsSync(CLIENT)) {
		console.error(`early-hints: ${CLIENT} 가 없다 — astro build 뒤에 돌린다`);
		return 2;
	}
	const blocks: string[] = [];
	for (const file of htmlFiles(CLIENT).sort()) {
		const route = routeOf(relative(CLIENT, file));
		if (!route) continue;
		const links = linksOf(readFileSync(file, "utf8"));
		if (links.length === 0) continue;
		blocks.push(`${route}\n  Link: ${links.join(", ")}`);
	}
	if (blocks.length === 0) {
		console.error("early-hints: preload 할 프리렌더 HTML 이 0개 — 판정 불능");
		return 2;
	}
	const prev = existsSync(HEADERS) ? readFileSync(HEADERS, "utf8") : "";
	const start = prev.indexOf(BEGIN);
	const end = prev.indexOf(END);
	const outside =
		start >= 0 && end > start ? prev.slice(0, start) + prev.slice(end + END.length) : prev;
	const next = `${outside.trimEnd()}\n\n${BEGIN}\n${blocks.join("\n")}\n${END}\n`;
	writeFileSync(HEADERS, next.trimStart());
	console.log(
		`early-hints: ${blocks.length}개 경로에 Link 헤더 → ${relative(process.cwd(), HEADERS)}`,
	);
	return 0;
}

process.exit(main());
