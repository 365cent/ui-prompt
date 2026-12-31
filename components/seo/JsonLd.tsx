const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") ||
  "https://www.uiprompt.site";

const SITE_GRAPH = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "UI Design Prompt",
      description:
        "Curated UI design style prompt templates, reusable UI components, and live interactive demos for AI-assisted frontend development.",
      inLanguage: ["en-US", "zh-CN"],
      potentialAction: {
        "@type": "SearchAction",
        target: `${SITE_URL}/en/styles?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@type": "SoftwareApplication",
      "@id": `${SITE_URL}/#app`,
      name: "UI Design Prompt",
      applicationCategory: "DeveloperApplication",
      operatingSystem: "Web",
      keywords:
        "AI UI design prompt templates, Claude Code UI prompts, Cursor design system rules, Tailwind CSS v4 templates, Glassmorphism, Neo-Brutalism, Minimalism, Fluent Design 2.0, Swiss Design, accessible React UI components",
      isBasedOn: "https://www.uiprompt.site/",
      codeRepository: "https://github.com/TonnyWong1052/UI-Prompt",
      author: {
        "@type": "Person",
        name: "TonnyWong1052",
        url: "https://github.com/TonnyWong1052",
      },
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
    },
    {
      "@type": "FAQPage",
      "@id": `${SITE_URL}/#faq`,
      mainEntity: [
        {
          "@type": "Question",
          name: "How do I use UI Design Prompt with Claude Code, Cursor, or Codex?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Open any of the 73 design styles or 25 UI components, click Prompt to open the specification drawer, copy the structured prompt, and paste it into Claude Code, Cursor, Codex, or your project's design rules file.",
          },
        },
        {
          "@type": "Question",
          name: "How does a structured UI prompt prevent generic AI-looking websites?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Each template specifies exact color palettes, typography scales, surface elevation, spacing rhythm, and interaction rules so AI coding tools generate cohesive interfaces instead of default gradients and arbitrary padding.",
          },
        },
        {
          "@type": "Question",
          name: "Which frontend frameworks and CSS libraries work with these templates?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Every style and component includes framework-agnostic HTML, CSS, and Tailwind CSS specifications that adapt cleanly to Next.js, React, Vue, Svelte, Astro, and design systems like Cloudflare Kumo UI.",
          },
        },
      ],
    },
  ],
};

export function SiteJsonLd() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(SITE_GRAPH) }}
    />
  );
}
