import { component$ } from "@builder.io/qwik";
import { QwikCityProvider, RouterOutlet } from "@builder.io/qwik-city";
import { fontPreloads, fontsCssHref } from "./fonts-href";

import "./styles/layers.css";
import "./styles/reset.css";
import "./styles/tokens/primitives.css";
import "./styles/tokens/semantic.css";
import "./styles/tokens/accent.css";
import "./styles/typography.css";

export default component$(() => {
	return (
		<QwikCityProvider>
			<head>
				{/* v4 type — self-host. @font-face 는 생성물(@modfolio/fonts · `bun run fonts`, 내용 해시 이름).
				    Typekit(fmh4fod)·jsDelivr Pretendard 는 뺐다 — 토큰이 부르는 가족은 전부 여기서 온다. */}
				{fontPreloads.map((h) => (
					<link
						key={h}
						rel="preload"
						as="font"
						type="font/woff2"
						href={h}
						crossOrigin="anonymous"
					/>
				))}
				<link rel="stylesheet" href={fontsCssHref} />

				<meta charset="utf-8" />
				<meta name="viewport" content="width=device-width, initial-scale=1.0" />
				<title>Modfolio Axiom</title>
				<meta name="description" content="테크놀로지 & 모빌리티 그룹 포탈" />

				{/* Dark UI — render native controls/scrollbars/form fields dark and
				    avoid a light flash before the stylesheet's dark surfaces apply. */}
				<meta name="color-scheme" content="dark" />
				<meta name="theme-color" content="#0a0a14" />
				<link rel="icon" type="image/svg+xml" href="/favicon.svg" />
				<link rel="canonical" href="https://nexus.modfolio.io" />

				{/* Social / Open Graph (no og:image — a raster card is an owner-supplied
				    asset; summary card degrades gracefully without one). */}
				<meta property="og:title" content="Modfolio Axiom" />
				<meta property="og:description" content="테크놀로지 & 모빌리티 그룹 포탈" />
				<meta property="og:type" content="website" />
				<meta property="og:url" content="https://nexus.modfolio.io" />
				<meta property="og:locale" content="ko_KR" />
				<meta name="twitter:card" content="summary" />
				<meta name="twitter:title" content="Modfolio Axiom" />
				<meta name="twitter:description" content="테크놀로지 & 모빌리티 그룹 포탈" />
			</head>
			<body>
				<RouterOutlet />
			</body>
		</QwikCityProvider>
	);
});
