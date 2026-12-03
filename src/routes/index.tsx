import { createFileRoute } from "@tanstack/react-router";

import { Experience } from "@/components/wedding/Experience";
import { SITE_DESCRIPTION, SITE_TITLE } from "@/content/site";

// The whole page is WebGL, scroll-scrubbed 3D and canvas particles, none of which can render
// on the server, so this route is client-only. The head() below is still served.
export const Route = createFileRoute("/")({
  ssr: false,
  head: () => ({
    meta: [
      { title: SITE_TITLE },
      { name: "description", content: SITE_DESCRIPTION },
      { property: "og:title", content: SITE_TITLE },
      { property: "og:description", content: SITE_DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Experience,
});
