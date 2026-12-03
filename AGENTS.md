<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Couple names, the anniversary day and the photo list live only in `src/content/site.ts`; components read them from there. Why: a name or date changes in one place.
- Date rules (which anniversary, countdown) live in `src/lib/anniversary.ts` with tests in `src/test/anniversary.test.ts`. Why: they must not depend on React or the clock of a component.
- One fixed WebGL canvas (`src/components/wedding/three/StoryCanvas.tsx`) serves every 3D scene. Scroll sections claim it and write plain numbers to `three/stage.ts`; the scene reads them in `useFrame`. Why: several canvases at once stall phones, and React state in the frame loop re-renders 60 times a second.
- Pinned scenes are a tall wrapper with a `sticky top-0 h-screen` child, scrubbed through `usePinnedProgress` (`wedding/util.ts`), not ScrollTrigger `pin`. Why: no pin spacers, so the travelling thread and Lenis keep a stable layout.
- The `/` route is `ssr: false`. Why: the page is canvas and scroll driven end to end.
- No post-processing passes on the canvas: it is transparent over the page. Glow is done with additive sprites.
