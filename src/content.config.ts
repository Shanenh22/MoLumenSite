import { defineCollection, z } from "astro:content";
import { glob, file } from "astro/loaders";

/** Existing readings only — never add a service here without owner confirmation. */
const services = defineCollection({
  loader: glob({ pattern: "*.json", base: "./src/content/services" }),
  schema: z.object({
    name: z.string(),
    shortName: z.string(),
    slug: z.string(),
    seoTitle: z.string().optional(), // complete Google title, 60 characters or fewer
    seoDescription: z.string().optional(), // Google description, 155 characters or fewer
    purpose: z.string(), // plain-English, visitor language
    bookingLine: z.string().optional(), // one plain line under the name on /book/
    method: z.string(), // astrological method
    bestFor: z.array(z.string()),
    notFor: z.array(z.string()),
    durationMinutes: z.number().nullable(), // null = written/async
    durationLabel: z.string(),
    price: z.number().nullable(), // base/lowest price; null until owner confirms
    priceConfirmed: z.boolean().default(false), // unconfirmed prices render with a visible label
    priceLabel: z.string().optional(), // display override, e.g. "$150 (60 min) · $200 (90 min)"
    options: z
      .array(
        z.object({
          label: z.string(), // e.g. "90 minutes — the full tour"
          durationLabel: z.string(),
          price: z.number(),
          bookingEventId: z.string().default(""),
          note: z.string().optional(),
          bookingLine: z.string().optional(), // overrides the service line on /book/
        }),
      )
      .default([]), // variants of the same reading (e.g. 60/90-minute natal)
    audience: z.enum(["new", "established", "any"]).default("any"), // who may book
    currency: z.string().default("USD"),
    format: z.array(z.string()), // e.g. ["Zoom", "Phone", "In person (DFW, by inquiry)"]
    birthDataRequired: z.enum(["none", "self", "both"]),
    intakeRequirements: z.array(z.string()),
    includes: z.array(z.string()),
    deliverables: z.array(z.string()),
    preparation: z.array(z.string()),
    cancellationPolicy: z.string(),
    reschedulingPolicy: z.string(),
    bookingEventId: z.string().default(""), // Cal.com event slug
    related: z.array(z.string()).default([]),
    relatedLearn: z.array(z.string()).default([]),
    featured: z.boolean().default(false),
    available: z.boolean().default(true),
    ownerReview: z.boolean().default(true), // Phase 4 flag
  }),
});

/** Mo's blog: essays, guides, and anything she writes that isn't a dated sky event. */
const blog = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/blog" }),
  schema: z.object({
    title: z.string(),
    seoTitle: z.string().optional(), // complete Google title, 60 characters or fewer
    description: z.string(),
    publishDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    category: z.string(),
    tags: z.array(z.string()).default([]),
    /** Key from src/config/images.ts `scenes` — optional; a default is used if omitted. */
    heroImage: z.string().optional(),
    featured: z.boolean().default(false),
    related: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
    ownerReview: z.boolean().default(true),
  }),
});

const skyEvents = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/sky-events" }),
  schema: z.object({
    title: z.string(),
    eventType: z.enum([
      "lunation",
      "eclipse",
      "retrograde",
      "ingress",
      "aspect",
      "other",
    ]),
    start: z.coerce.date(),
    end: z.coerce.date().optional(),
    timezone: z.string().default("America/Chicago"),
    planets: z.array(z.string()).default([]),
    sign: z.string().optional(),
    /** Exact moment in UTC. Shown in Central and Eastern on the event page. */
    exactAt: z.preprocess((v) => (v === "" ? undefined : v), z.coerce.date().optional()),
    /** Zodiac position at `start`, e.g. "17°18′ Capricorn". */
    position: z.string().optional(),
    /** Retrogrades only: position at `end`, and the date the planet backs into the previous sign. */
    endPosition: z.string().optional(),
    signChange: z.preprocess((v) => (v === "" ? undefined : v), z.coerce.date().optional()),
    /** Retrogrades only: when the planet first crosses, and finally clears, the same degrees. */
    shadowStart: z.preprocess((v) => (v === "" ? undefined : v), z.coerce.date().optional()),
    shadowEnd: z.preprocess((v) => (v === "" ? undefined : v), z.coerce.date().optional()),
    /** Optional page heading, when `title` alone would not say what or when. */
    heading: z.string().optional(),
    /** Short calendar notes set this to false so search engines skip them. */
    searchable: z.boolean().default(true),
    /** Optional search-result title and description. The page heading stays `title`. */
    seoTitle: z.string().optional(),
    seoDescription: z.string().optional(),
    summary: z.string(), // informational
    interpretation: z.boolean().default(false), // true when body contains Mo's take
    featured: z.boolean().default(false),
    displayThrough: z.coerce.date().optional(),
    sourceNote: z.string().default(""),
    lastVerified: z.coerce.date(),
    /** Shown in the calendar and timeline, but not in the short "next" lists. */
    minor: z.boolean().default(false),
    draft: z.boolean().default(false), // CMS-safe work-in-progress flag
    ownerReview: z.boolean().default(true),
  }),
});

/**
 * Videos. Currently an empty array, and that is correct — keep it.
 *
 * The build logs "No items found in ./src/content/videos/videos.json" and "The
 * collection videos does not exist or is empty". Unlike the `courses`/`guides`
 * declarations removed at the foot of this file, this one is real: the JSON
 * file exists, `.pages.yml` exposes it as a Pages CMS editor so Mo can add
 * videos without touching code, and `/videos/` reads it and renders an honest
 * empty state.
 *
 * So the warning marks an empty shelf, not a missing one. Deleting the
 * collection to silence it would take away the no-code path that is the whole
 * point. It clears itself the moment Mo publishes a first video.
 */
const videos = defineCollection({
  loader: file("./src/content/videos/videos.json"),
  schema: z.object({
    id: z.string(),
    platform: z.enum(["youtube", "instagram"]),
    externalId: z.string(), // YouTube video ID or Instagram URL
    title: z.string(),
    description: z.string(),
    category: z.enum([
      "current-sky",
      "astrology-basics",
      "relationships",
      "personal-purpose",
    ]),
    thumbnail: z.string().optional(),
    publishedDate: z.coerce.date(),
    durationSeconds: z.number().optional(),
    featured: z.boolean().default(false),
    transcriptStatus: z.enum(["none", "summary", "full"]).default("none"),
    related: z.array(z.string()).default([]),
    draft: z.boolean().default(false), // CMS-safe work-in-progress flag
  }),
});

const glossary = defineCollection({
  loader: file("./src/content/glossary/terms.json"),
  schema: z.object({
    id: z.string(),
    term: z.string(),
    definition: z.string(),
    related: z.array(z.string()).default([]),
    learnLink: z.string().optional(),
  }),
});

/**
 * There is deliberately no `explore` collection.
 *
 * One was declared here, and mapped in `.pages.yml` as an "Astrology reference
 * library" editor, but `src/content/explore/` has never existed — not on disk
 * and not anywhere in git history — and `getCollection('explore')` was never
 * called. It produced a build warning, and a Pages CMS section Mo could open
 * and find empty. `docs/pages-cms-for-mo.md` gave her step-by-step instructions
 * for editing pages through it.
 *
 * The reference library is 25 hand-written `.astro` pages under
 * `src/pages/explore/`. Making them genuinely CMS-editable means migrating them
 * to markdown, and they carry components (`Layers`, `FurtherReading`),
 * per-page structured data and hand-placed inline links that have to stay in
 * step with the prose — the same reason the changelog gives for not rushing the
 * `/birth-time/` body into a collection. That migration is on the backlog as
 * its own task with its own verification pass.
 *
 * Until it happens, declaring the collection claimed a capability that did not
 * exist. Removed rather than pointed at an empty directory, because an empty
 * CMS editor is worse than an absent one: it looks like something Mo did wrong.
 */

/** Genuine, permissioned testimonials only. Unapproved entries never render in production. */
const testimonials = defineCollection({
  loader: file("./src/content/testimonials/testimonials.json"),
  schema: z.object({
    id: z.string(),
    quote: z.string(),
    attribution: z.string(), // "First L." — never invent an initial
    service: z.string().optional(),
    approved: z.boolean().default(false),
    permissionNote: z.string(), // how permission was established
  }),
});

const faqs = defineCollection({
  loader: file("./src/content/faqs/faqs.json"),
  schema: z.object({
    id: z.string(),
    question: z.string(),
    answer: z.string(),
    scope: z.string().default("global"), // 'global' or a service slug
    order: z.number().default(0),
  }),
});

const legal = defineCollection({
  loader: glob({ pattern: "*.{md,mdx}", base: "./src/content/legal" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    updatedDate: z.coerce.date(),
    reviewStatus: z
      .enum(["attorney-review-required", "owner-approved", "reviewed"])
      .default("attorney-review-required"),
  }),
});

/**
 * `courses` and `guides` collections were declared here and removed on
 * 2026-08-08.
 *
 * They were the same defect as the `explore` collection removed earlier: a
 * schema pointing at `src/content/courses/` and `src/content/guides/`, neither
 * of which has ever existed on disk or in git history. Nothing called
 * `getCollection` on either, neither appeared in `.pages.yml`, and `/courses/`
 * and `/guides/` are hand-written pages that never read them. The only effect
 * was two `[glob-loader] base directory does not exist` warnings on every
 * build — noise that trains everyone to skim build output, which is how a real
 * warning gets missed.
 *
 * Declaring a schema does not reserve anything. When real courses or guides
 * exist, add the collection in the same change that creates the content and
 * the CMS block, exactly as the explore removal note says.
 */

export const collections = {
  services,
  blog,
  skyEvents,
  videos,
  glossary,
  testimonials,
  faqs,
  legal,
};
