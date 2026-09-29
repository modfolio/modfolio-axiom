import cloudflare from "@astrojs/cloudflare";
import { defineConfig } from "astro/config";

export default defineConfig({
	output: "server",
	adapter: cloudflare(),
	site: "https://axiom.modfolio.io",
	// 프리렌더 페이지를 `contact.html` 로 낸다 — `contact/index.html` 이면 정적 자산의
	// auto-trailing-slash 가 `/contact` → `/contact/` 로 한 홉 더 돌린다(링크는 `/contact`).
	build: { format: "file" },
});
