# Studio project images

Project images appear in Selected Work at `/studio/#work`. The section uses the existing project images until you add replacements.

| Project | Folder |
| --- | --- |
| VisitFootball | `vf/` |
| Le Casablanca Hotel | `casablanca/` |
| Afus | `afus/` |
| Allied Home | `allied/` |

Place a `preview.webp` in the relevant folder to replace the standard showcase image or the After image in a comparison. Add a `before.webp` only when you have a genuine original screenshot from the same project and view. A Before image enables the slider. VisitFootball already has an original screenshot in the portfolio.

For a comparison, export both views at the same browser viewport and zoom, with the same top edge. Use matching 16:10 crops, such as 1600 × 1000. The comparison scales both images uniformly against the same frame. Full-page captures are cropped from the top.

Run a fresh site build after adding assets. Update the image descriptions and project copy in `src/data/studio-work.ts` if the new images show different screens.
