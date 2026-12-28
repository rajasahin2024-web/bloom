/**
 * Section registry — maps each section `type` string to its React component
 * and its edit-form field spec. SitePage renders via SECTION_REGISTRY;
 * SiteEditor auto-generates its form from SECTION_META.
 *
 * FieldSpec kinds: text, textarea, richtext, url, image, toggle, select,
 * group (nested single object) and list:true (array of itemFields).
 */
import { createElement, lazy, Suspense, type ComponentType } from "react";
import { NavSection } from "./NavSection";
import { HeroSection } from "./HeroSection";
import { StatsStripSection } from "./StatsStripSection";
import { DestinationsSection } from "./DestinationsSection";
import { RichBlockSection } from "./RichBlockSection";
import { StepsSection } from "./StepsSection";
import { FeatureGridSection } from "./FeatureGridSection";
import { ShowcaseSection } from "./ShowcaseSection";
import { CertificateListSection } from "./CertificateListSection";
import { StaffCardsSection } from "./StaffCardsSection";
import { TestimonialCardsSection } from "./TestimonialCardsSection";
import { OverseasSection } from "./OverseasSection";
import { UniversityGridSection } from "./UniversityGridSection";
import { CtaStripSection } from "./CtaStripSection";
import { PricingTiersSection } from "./PricingTiersSection";
import { ReachSection } from "./ReachSection";
import { LifeSection } from "./LifeSection";
import { PaperCtaSection } from "./PaperCtaSection";
import { ContactSection } from "./ContactSection";
import { FooterSection } from "./FooterSection";
import { BandTableSection } from "./BandTableSection";
import { FaqSection } from "./FaqSection";
import { CourseGridSection } from "./CourseGridSection";
import { UniFilterSection } from "./UniFilterSection";
import { DataTableSection } from "./DataTableSection";
import { MomentsSection } from "./MomentsSection";
import { MapBlockSection } from "./MapBlockSection";
import { JobListSection } from "./JobListSection";
import { BlogGridSection } from "./BlogGridSection";
import { BlogFilterSection } from "./BlogFilterSection";
import { LegalPageSection, NotFoundSection, PackageHeroSection, PhotoBandSection, WhereNextSection } from "./UtilitySections";
import { HomeHeroSection, JourneySection, TestimonialScrollSection, CourseRailSection } from "./HomeInteractiveSections";
import { AnimatedHeroSection } from "./AnimatedHeroSection";
import type { FieldSpec, SectionMeta } from "./types";


// Non-homepage sections are code-split so first paint of the public home page
// downloads only the sections it actually renders. A blank Suspense fallback is
// intentional for below-fold blocks. The animated marketing hero is imported
// eagerly because it is the first layout block: lazy-loading it compressed the
// sections below into the initial viewport, causing their scroll reveals to fire
// before the hero expanded them back down the page.
/* eslint-disable @typescript-eslint/no-explicit-any */
type RegistryComponentProps = { props: any; animation?: any };
function lazyRegistryComponent(
  loader: () => Promise<{ default: ComponentType<any> }>,
): ComponentType<RegistryComponentProps> {
  const LazySection = lazy(loader);
  return function LazyRegistrySection(props: RegistryComponentProps) {
    return createElement(Suspense, { fallback: null }, createElement(LazySection, props));
  };
}
/* eslint-enable @typescript-eslint/no-explicit-any */

const JobFormRegistrySection = lazyRegistryComponent(() =>
  import("./JobFormSection").then((m) => ({ default: m.JobFormSection })),
);
const AuthPageRegistrySection = lazyRegistryComponent(() =>
  import("./AuthPageSection").then((m) => ({ default: m.AuthPageSection })),
);
const CourseFinderRegistrySection = lazyRegistryComponent(() =>
  import("./InteractiveMarketingSections").then((m) => ({ default: m.CourseFinderSection })),
);
const CourseCatalogueRegistrySection = lazyRegistryComponent(() =>
  import("./InteractiveMarketingSections").then((m) => ({ default: m.CourseCatalogueSection })),
);
const WeekPlanRegistrySection = lazyRegistryComponent(() =>
  import("./InteractiveMarketingSections").then((m) => ({ default: m.WeekPlanSection })),
);
const PackageTeaserRegistrySection = lazyRegistryComponent(() =>
  import("./InteractiveMarketingSections").then((m) => ({ default: m.PackageTeaserSection })),
);
const PackageBuilderRegistrySection = lazyRegistryComponent(() =>
  import("./InteractiveMarketingSections").then((m) => ({ default: m.PackageBuilderSection })),
);
const PackageServicesRegistrySection = lazyRegistryComponent(() =>
  import("./InteractiveMarketingSections").then((m) => ({ default: m.PackageServicesSection })),
);
const ResultsExperienceRegistrySection = lazyRegistryComponent(() =>
  import("./InteractiveMarketingSections").then((m) => ({ default: m.ResultsExperienceSection })),
);

const tableCellEditorFields: FieldSpec[] = [
  { kind: "text", key: "text", label: "Text" },
  { kind: "text", key: "sub", label: "Sub-line" },
  { kind: "toggle", key: "bold", label: "Bold" },
  { kind: "toggle", key: "strong", label: "Strong accent" },
  { kind: "toggle", key: "mono", label: "Monospace" },
];

const tableDataEditorFields: FieldSpec[] = [
  { kind: "text", key: "columns", label: "Columns", list: true },
  {
    kind: "text",
    key: "rows",
    label: "Rows",
    list: true,
    itemFields: [
      {
        kind: "text",
        key: "cells",
        label: "Cells",
        list: true,
        itemFields: tableCellEditorFields,
      },
    ],
  },
];

// The homepage interaction components expose direct React props rather than
// the CMS `{props}` wrapper used by SECTION_REGISTRY; these adapters keep
// the component files isolated while preserving the typed-section contract.
function interactiveKey(props: Record<string, unknown>): string {
  return JSON.stringify(props);
}

function HomeHeroRegistry({ props }: { props: Record<string, unknown> }) {
  return createElement(HomeHeroSection, { ...props, key: interactiveKey(props) });
}
function JourneyRegistry({ props }: { props: Record<string, unknown> }) {
  return createElement(JourneySection, { ...props, key: interactiveKey(props) });
}
function TestimonialScrollRegistry({ props }: { props: Record<string, unknown> }) {
  return createElement(TestimonialScrollSection, { ...props, key: interactiveKey(props) });
}
function CourseRailRegistry({ props }: { props: Record<string, unknown> }) {
  return createElement(CourseRailSection, { ...props, key: interactiveKey(props) });
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const SECTION_REGISTRY: Record<string, ComponentType<{ props: any; animation?: any }>> = {
  nav: NavSection,
  hero: HeroSection,
  stats_strip: StatsStripSection,
  destinations: DestinationsSection,
  rich_block: RichBlockSection,
  steps: StepsSection,
  feature_grid: FeatureGridSection,
  showcase: ShowcaseSection,
  certificate_list: CertificateListSection,
  staff_cards: StaffCardsSection,
  testimonial_cards: TestimonialCardsSection,
  overseas: OverseasSection,
  university_grid: UniversityGridSection,
  cta_strip: CtaStripSection,
  pricing_tiers: PricingTiersSection,
  reach: ReachSection,
  life: LifeSection,
  paper_cta: PaperCtaSection,
  contact: ContactSection,
  footer: FooterSection,
  band_table: BandTableSection,
  faq: FaqSection,
  course_grid: CourseGridSection,
  uni_filter: UniFilterSection,
  data_table: DataTableSection,
  moments: MomentsSection,
  map_block: MapBlockSection,
  job_list: JobListSection,
  job_form: JobFormRegistrySection,
  blog_grid: BlogGridSection,
  blog_filter: BlogFilterSection,
  auth_page: AuthPageRegistrySection,
  animated_hero: AnimatedHeroSection,
  where_next: WhereNextSection,
  legal_page: LegalPageSection,
  not_found: NotFoundSection,
  package_hero: PackageHeroSection,
  photo_band: PhotoBandSection,
  home_hero_interactive: HomeHeroRegistry,
  journey: JourneyRegistry,
  testimonial_scroll: TestimonialScrollRegistry,
  course_rail: CourseRailRegistry,
  course_finder: CourseFinderRegistrySection,
  course_catalogue: CourseCatalogueRegistrySection,
  week_plan: WeekPlanRegistrySection,
  package_teaser: PackageTeaserRegistrySection,
  package_builder: PackageBuilderRegistrySection,
  package_services: PackageServicesRegistrySection,
  results_experience: ResultsExperienceRegistrySection,
};

const linkFields: FieldSpec[] = [
  { kind: "text", key: "label", label: "Label" },
  { kind: "url", key: "href", label: "Link" },
];

const ctaFields: FieldSpec[] = [
  { kind: "text", key: "label", label: "Label" },
  { kind: "url", key: "href", label: "Link" },
  { kind: "text", key: "icon", label: "Icon" },
];

export const SECTION_META: Record<string, SectionMeta> = {
  announcement_bar: {
    label: "Announcement bar",
    fields: [
      { kind: "textarea", key: "text", label: "Announcement text" },
      { kind: "text", key: "cta_label", label: "CTA label" },
      { kind: "url", key: "href", label: "CTA link" },
    ],
  },
  nav: {
    label: "Navigation",
    fields: [
      {
        kind: "group",
        key: "brand",
        label: "Brand",
        fields: [
          { kind: "text", key: "name", label: "Name" },
          { kind: "text", key: "tagline", label: "Tagline" },
          { kind: "image", key: "logo_url", label: "Logo" },
        ],
      },
      {
        kind: "text",
        key: "links",
        label: "Desktop links",
        list: true,
        itemFields: linkFields,
      },
      {
        kind: "text",
        key: "mobile_links",
        label: "Mobile menu links",
        list: true,
        itemFields: linkFields,
      },
      {
        kind: "group",
        key: "cta",
        label: "Call to action",
        fields: [
          { kind: "url", key: "signin_href", label: "Sign-in link" },
          { kind: "url", key: "signup_href", label: "Sign-up link" },
          { kind: "text", key: "signup_label", label: "Sign-up label" },
        ],
      },
    ],
  },
  hero: {
    label: "Hero",
    fields: [
      { kind: "text", key: "badge", label: "Badge text" },
      { kind: "textarea", key: "headline", label: "Headline" },
      { kind: "textarea", key: "subhead", label: "Subhead" },
      { kind: "group", key: "primary_btn", label: "Primary button", fields: ctaFields },
      { kind: "group", key: "secondary_btn", label: "Secondary button", fields: ctaFields },
      {
        kind: "group",
        key: "stats_line",
        label: "Stats line",
        fields: [
          { kind: "text", key: "students", label: "Students" },
          { kind: "text", key: "band_gain", label: "Band gain" },
          { kind: "text", key: "reach_pct", label: "Reach %" },
        ],
      },
      {
        kind: "text",
        key: "avatars",
        label: "Avatars",
        list: true,
        itemFields: [
          { kind: "image", key: "media_url", label: "Photo" },
          { kind: "text", key: "initials", label: "Initials" },
        ],
      },
    ],
  },
  stats_strip: {
    label: "Stats strip",
    fields: [
      {
        kind: "text",
        key: "items",
        label: "Items",
        list: true,
        itemFields: [
          { kind: "text", key: "label", label: "Label" },
          { kind: "text", key: "value", label: "Value" },
          { kind: "text", key: "prefix", label: "Prefix" },
          { kind: "text", key: "suffix", label: "Suffix" },
        ],
      },
      { kind: "text", key: "destinations_title", label: "Destinations eyebrow" },
      {
        kind: "text",
        key: "destinations",
        label: "Destinations",
        list: true,
        itemFields: [{ kind: "text", key: "name", label: "Name" }],
      },
    ],
  },
  destinations: {
    label: "Destinations",
    fields: [
      { kind: "text", key: "heading", label: "Heading" },
      { kind: "textarea", key: "lead", label: "Lead" },
      {
        kind: "text",
        key: "stats",
        label: "Stats",
        list: true,
        itemFields: [
          { kind: "text", key: "value", label: "Value" },
          { kind: "text", key: "label", label: "Label" },
        ],
      },
      {
        kind: "text",
        key: "items",
        label: "Items",
        list: true,
        itemFields: [
          { kind: "text", key: "name", label: "Name" },
          { kind: "image", key: "flag_url", label: "Flag" },
          { kind: "textarea", key: "blurb", label: "Blurb" },
        ],
      },
    ],
  },
  rich_block: {
    label: "Rich block",
    fields: [
      {
        kind: "select",
        key: "layout",
        label: "Layout",
        options: ["cards", "hero", "founded"],
      },
      { kind: "text", key: "eyebrow", label: "Eyebrow" },
      { kind: "text", key: "heading", label: "Heading" },
      { kind: "textarea", key: "body", label: "Body" },
      { kind: "textarea", key: "body_secondary", label: "Secondary body" },
      {
        kind: "select",
        key: "variant",
        label: "Variant",
        options: ["paper", "dark", "tight"],
      },
      {
        kind: "group",
        key: "primary_btn",
        label: "Primary button (hero)",
        fields: [
          { kind: "text", key: "label", label: "Label" },
          { kind: "url", key: "href", label: "Link" },
          { kind: "text", key: "icon", label: "Icon name" },
        ],
      },
      {
        kind: "group",
        key: "secondary_btn",
        label: "Secondary button (hero)",
        fields: [
          { kind: "text", key: "label", label: "Label" },
          { kind: "url", key: "href", label: "Link" },
        ],
      },
      {
        kind: "text",
        key: "stats",
        label: "Stats (hero)",
        list: true,
        itemFields: [
          { kind: "text", key: "value", label: "Value" },
          { kind: "text", key: "label", label: "Label" },
        ],
      },
      {
        kind: "text",
        key: "photos",
        label: "Photos (hero)",
        list: true,
        itemFields: [
          { kind: "image", key: "media_url", label: "Photo" },
          { kind: "text", key: "caption", label: "Caption" },
          { kind: "text", key: "sub", label: "Sub-caption" },
        ],
      },
      {
        kind: "text",
        key: "cards",
        label: "Cards",
        list: true,
        itemFields: [
          { kind: "text", key: "icon", label: "Icon name" },
          { kind: "text", key: "title", label: "Title" },
          { kind: "textarea", key: "body", label: "Body" },
          { kind: "text", key: "bullets", label: "Bullet points", list: true },
          { kind: "url", key: "href", label: "Link" },
        ],
      },
      {
        kind: "group",
        key: "side",
        label: "Side panel",
        fields: [
          { kind: "text", key: "kind", label: "Panel kind" },
          { kind: "text", key: "eyebrow", label: "Eyebrow" },
          { kind: "text", key: "heading", label: "Heading" },
          { kind: "text", key: "title", label: "Title" },
          { kind: "textarea", key: "intro", label: "Intro" },
          ...tableDataEditorFields,
          {
            kind: "text",
            key: "tags",
            label: "Tags",
            list: true,
            itemFields: [
              { kind: "text", key: "text", label: "Text" },
              { kind: "text", key: "tone", label: "Tone" },
            ],
          },
          { kind: "text", key: "wrong_label", label: "Wrong label" },
          { kind: "textarea", key: "wrong", label: "Wrong sentence" },
          { kind: "textarea", key: "right", label: "Corrected sentence" },
          { kind: "text", key: "why_label", label: "Why label" },
          { kind: "textarea", key: "why", label: "Why correction matters" },
          { kind: "text", key: "bands_label", label: "Bands label" },
          {
            kind: "text",
            key: "bands",
            label: "Band scores",
            list: true,
            itemFields: [
              { kind: "text", key: "label", label: "Criterion" },
              { kind: "text", key: "score", label: "Score" },
              { kind: "number", key: "pct", label: "Percent" },
              { kind: "text", key: "tone", label: "Tone" },
            ],
          },
          {
            kind: "text",
            key: "items",
            label: "Items",
            list: true,
            itemFields: [
              { kind: "text", key: "icon", label: "Icon" },
              { kind: "text", key: "tone", label: "Tone" },
              { kind: "text", key: "title", label: "Title" },
              { kind: "textarea", key: "body", label: "Body" },
            ],
          },
          { kind: "textarea", key: "note", label: "Note" },
          { kind: "textarea", key: "footnote", label: "Footnote" },
        ],
      },
      { kind: "text", key: "pad_top", label: "Padding top (px)" },
      { kind: "text", key: "pad_bottom", label: "Padding bottom (px)" },
    ],
  },
  steps: {
    label: "Steps",
    fields: [
      { kind: "text", key: "eyebrow", label: "Eyebrow" },
      { kind: "text", key: "heading", label: "Heading" },
      { kind: "textarea", key: "lead", label: "Lead" },
      {
        kind: "select",
        key: "variant",
        label: "Variant",
        options: ["paper", "dark", "tight"],
      },
      { kind: "toggle", key: "mid", label: "Centred heading" },
      { kind: "text", key: "anchor_id", label: "Anchor id" },
      {
        kind: "text",
        key: "steps",
        label: "Steps",
        list: true,
        itemFields: [
          { kind: "text", key: "n", label: "Number" },
          { kind: "text", key: "icon", label: "Icon name (card grid)" },
          { kind: "text", key: "title", label: "Title" },
          { kind: "textarea", key: "body", label: "Body" },
        ],
      },
      { kind: "text", key: "pad_top", label: "Padding top (px)" },
      { kind: "text", key: "pad_bottom", label: "Padding bottom (px)" },
    ],
  },
  feature_grid: {
    label: "Feature grid",
    fields: [
      { kind: "text", key: "eyebrow", label: "Eyebrow" },
      { kind: "text", key: "heading", label: "Heading" },
      { kind: "textarea", key: "lead", label: "Lead" },
      {
        kind: "select",
        key: "variant",
        label: "Variant",
        options: ["dark", "paper", "tight"],
      },
      { kind: "toggle", key: "mid", label: "Centred heading" },
      { kind: "text", key: "columns", label: "Columns (2 or 3)" },
      { kind: "number", key: "head_mb", label: "Heading bottom spacing (px)" },
      {
        kind: "group",
        key: "cta",
        label: "Call to action",
        fields: [
          { kind: "text", key: "label", label: "Label" },
          { kind: "url", key: "href", label: "Link" },
          { kind: "text", key: "icon", label: "Icon name" },
        ],
      },
      {
        kind: "text",
        key: "features",
        label: "Features",
        list: true,
        itemFields: [
          { kind: "text", key: "icon", label: "Icon name" },
          { kind: "text", key: "title", label: "Title" },
          { kind: "text", key: "sub", label: "Sub-line (skillcard)" },
          { kind: "textarea", key: "body", label: "Body" },
          { kind: "text", key: "color", label: "Header background (skillcard)" },
          {
            kind: "text",
            key: "rows",
            label: "Rows (skillcard)",
            list: true,
            itemFields: [
              { kind: "text", key: "label", label: "Label" },
              { kind: "text", key: "value", label: "Value" },
            ],
          },
          { kind: "textarea", key: "tip", label: "Tip box (skillcard)" },
          { kind: "text", key: "tip_label", label: "Tip box label (skillcard)" },
          { kind: "text", key: "kind", label: "News tag (kind)" },
          { kind: "text", key: "date", label: "News date (ISO)" },
        ],
      },
      { kind: "text", key: "pad_top", label: "Padding top (px)" },
      { kind: "text", key: "pad_bottom", label: "Padding bottom (px)" },
    ],
  },
  showcase: {
    label: "Showcase",
    fields: [
      { kind: "text", key: "eyebrow", label: "Eyebrow" },
      { kind: "text", key: "heading", label: "Heading" },
      { kind: "textarea", key: "body", label: "Body" },
      {
        kind: "text",
        key: "tabs",
        label: "Tour tabs",
        list: true,
        itemFields: [
          { kind: "text", key: "key", label: "Key" },
          { kind: "text", key: "icon", label: "Icon name" },
          { kind: "text", key: "title", label: "Title" },
          { kind: "textarea", key: "body", label: "Body" },
          { kind: "text", key: "url", label: "Browser chrome URL" },
          { kind: "image", key: "image_url", label: "Screenshot" },
          { kind: "text", key: "shot_label", label: "Screenshot placeholder label" },
        ],
      },
      { kind: "textarea", key: "note", label: "Info note" },
      { kind: "text", key: "demo_note", label: "Demo note" },
      {
        kind: "group",
        key: "media",
        label: "Media",
        fields: [
          { kind: "image", key: "url", label: "Image / video URL" },
          { kind: "select", key: "type", label: "Type", options: ["image", "video"] },
        ],
      },
      { kind: "group", key: "cta", label: "Call to action", fields: ctaFields },
      { kind: "text", key: "pad_top", label: "Padding top (px)" },
      { kind: "text", key: "pad_bottom", label: "Padding bottom (px)" },
    ],
  },
  certificate_list: {
    label: "Certificates",
    fields: [
      { kind: "text", key: "eyebrow", label: "Eyebrow" },
      { kind: "text", key: "heading", label: "Heading" },
      { kind: "text", key: "overall_label", label: "Overall score label" },
      { kind: "textarea", key: "lead", label: "Lead" },
      {
        kind: "text",
        key: "stats",
        label: "Stats",
        list: true,
        itemFields: [
          { kind: "text", key: "value", label: "Value" },
          { kind: "text", key: "label", label: "Label" },
        ],
      },
      {
        kind: "text",
        key: "items",
        label: "Items",
        list: true,
        itemFields: [
          { kind: "text", key: "name", label: "Name" },
          { kind: "text", key: "org", label: "Org line" },
          { kind: "text", key: "overall", label: "Overall band" },
          { kind: "text", key: "cefr", label: "CEFR" },
          {
            kind: "text",
            key: "skills",
            label: "Score rows",
            list: true,
            itemFields: [
              { kind: "text", key: "label", label: "Label" },
              { kind: "text", key: "value", label: "Value" },
            ],
          },
          { kind: "image", key: "logo_url", label: "Logo" },
          { kind: "textarea", key: "blurb", label: "Blurb" },
        ],
      },
    ],
  },
  staff_cards: {
    label: "Staff cards",
    fields: [
      { kind: "text", key: "eyebrow", label: "Eyebrow" },
      { kind: "text", key: "heading", label: "Heading" },
      { kind: "textarea", key: "lead", label: "Lead" },
      { kind: "number", key: "limit", label: "Cards shown" },
      { kind: "group", key: "cta", label: "Call to action", fields: ctaFields },
      {
        kind: "text",
        key: "staff",
        label: "Staff",
        list: true,
        itemFields: [
          { kind: "text", key: "name", label: "Name" },
          { kind: "text", key: "role", label: "Role" },
          { kind: "image", key: "photo_url", label: "Photo" },
          { kind: "textarea", key: "bio", label: "Bio" },
          { kind: "text", key: "from", label: "Location" },
          { kind: "text", key: "spec", label: "Specialism" },
          { kind: "text", key: "langs", label: "Languages" },
          { kind: "text", key: "years", label: "Years of experience" },
          { kind: "toggle", key: "lead", label: "Lead teacher card" },
          { kind: "text", key: "slot", label: "Image slot key" },
        ],
      },
    ],
  },
  testimonial_cards: {
    label: "Testimonials",
    fields: [
      { kind: "text", key: "eyebrow", label: "Eyebrow" },
      { kind: "text", key: "heading", label: "Heading" },
      { kind: "textarea", key: "lead", label: "Lead" },
      {
        kind: "text",
        key: "students",
        label: "Students",
        list: true,
        itemFields: [
          { kind: "text", key: "name", label: "Name" },
          { kind: "image", key: "photo_url", label: "Photo" },
          { kind: "text", key: "before_band", label: "Before band" },
          { kind: "text", key: "after_band", label: "After band" },
          { kind: "textarea", key: "quote", label: "Quote" },
          { kind: "text", key: "course", label: "Course" },
          { kind: "text", key: "from", label: "From" },
        ],
      },
    ],
  },
  overseas: {
    label: "Overseas",
    fields: [
      { kind: "text", key: "eyebrow", label: "Eyebrow" },
      { kind: "text", key: "heading", label: "Heading" },
      { kind: "textarea", key: "body", label: "Body" },
      {
        kind: "select",
        key: "variant",
        label: "Variant",
        options: ["dark", "paper", "tight"],
      },
      {
        kind: "group",
        key: "lockup",
        label: "Partnership lockup",
        fields: [
          {
            kind: "group",
            key: "bloom",
            label: "Bloom brand",
            fields: [
              { kind: "text", key: "name", label: "Name" },
              { kind: "text", key: "sub", label: "Sub-title" },
              { kind: "image", key: "logo_url", label: "Logo" },
            ],
          },
          {
            kind: "group",
            key: "partner",
            label: "Partner brand",
            fields: [
              { kind: "text", key: "name", label: "Name" },
              { kind: "text", key: "sub", label: "Sub-title" },
              { kind: "text", key: "mark", label: "Mark text" },
            ],
          },
          { kind: "textarea", key: "note", label: "Partnership note" },
        ],
      },
      {
        kind: "text",
        key: "items",
        label: "Journey items",
        list: true,
        itemFields: [
          { kind: "text", key: "title", label: "Title" },
          { kind: "textarea", key: "body", label: "Body" },
        ],
      },
      {
        kind: "group",
        key: "checklist",
        label: "Coverage checklist",
        fields: [
          { kind: "text", key: "eyebrow", label: "Eyebrow" },
          { kind: "text", key: "title", label: "Title" },
          {
            kind: "text",
            key: "items",
            label: "Checklist items",
            list: true,
            itemFields: [
              { kind: "text", key: "icon", label: "Icon" },
              { kind: "text", key: "title", label: "Title" },
              { kind: "textarea", key: "body", label: "Body" },
            ],
          },
        ],
      },
      { kind: "text", key: "unis_title", label: "Universities heading" },
      {
        kind: "text",
        key: "universities",
        label: "Universities",
        list: true,
        itemFields: [
          { kind: "text", key: "name", label: "Name" },
          { kind: "text", key: "country", label: "Country" },
          { kind: "text", key: "flag", label: "Flag" },
          { kind: "text", key: "course", label: "Course" },
          { kind: "text", key: "ielts", label: "IELTS requirement" },
          { kind: "text", key: "per_skill", label: "Per-skill requirement" },
        ],
      },
      {
        kind: "text",
        key: "stats",
        label: "Stats",
        list: true,
        itemFields: [
          { kind: "text", key: "value", label: "Value" },
          { kind: "text", key: "label", label: "Label" },
        ],
      },
      {
        kind: "group",
        key: "cta",
        label: "Call to action",
        fields: [
          { kind: "text", key: "label", label: "Label" },
          { kind: "url", key: "href", label: "Link" },
          { kind: "text", key: "icon", label: "Icon" },
        ],
      },
      { kind: "textarea", key: "cta_note", label: "CTA note" },
      { kind: "text", key: "requirements_prefix", label: "Requirements prefix" },
    ],
  },
  university_grid: {
    label: "University grid",
    fields: [
      { kind: "text", key: "eyebrow", label: "Eyebrow" },
      { kind: "text", key: "heading", label: "Heading" },
      { kind: "textarea", key: "lead", label: "Lead" },
      { kind: "number", key: "limit", label: "Cards shown" },
      { kind: "group", key: "cta", label: "Call to action", fields: ctaFields },
      {
        kind: "text",
        key: "universities",
        label: "Universities",
        list: true,
        itemFields: [
          { kind: "text", key: "name", label: "Name" },
          { kind: "image", key: "logo_url", label: "Campus photo" },
          { kind: "url", key: "href", label: "Link" },
          { kind: "text", key: "country", label: "Country" },
          { kind: "text", key: "flag", label: "Flag" },
          { kind: "text", key: "city", label: "City" },
          { kind: "number", key: "rank", label: "QS rank" },
          { kind: "text", key: "tuition", label: "Tuition" },
          { kind: "text", key: "intake", label: "Intake" },
          { kind: "text", key: "course", label: "Course" },
          { kind: "text", key: "ielts", label: "IELTS requirement" },
          { kind: "text", key: "perSkill", label: "Per-skill requirement" },
          { kind: "text", key: "toefl", label: "TOEFL requirement" },
          { kind: "toggle", key: "featured", label: "Featured on homepage" },
          { kind: "text", key: "photo_slot", label: "Image slot key" },
        ],
      },
    ],
  },
  cta_strip: {
    label: "CTA strip",
    fields: [
      { kind: "text", key: "eyebrow", label: "Eyebrow" },
      { kind: "text", key: "heading", label: "Heading" },
      { kind: "textarea", key: "body", label: "Body" },
      { kind: "group", key: "cta", label: "Call to action", fields: ctaFields },
      { kind: "group", key: "secondary_cta", label: "Secondary call to action", fields: ctaFields },
      { kind: "text", key: "flags", label: "Country flag badges", list: true },
    ],
  },
  pricing_tiers: {
    label: "Pricing tiers",
    fields: [
      { kind: "text", key: "eyebrow", label: "Eyebrow" },
      { kind: "text", key: "heading", label: "Heading" },
      { kind: "textarea", key: "lead", label: "Lead" },
      { kind: "textarea", key: "note", label: "Footnote" },
      {
        kind: "text",
        key: "tiers",
        label: "Tiers",
        list: true,
        itemFields: [
          { kind: "text", key: "name", label: "Name" },
          { kind: "text", key: "price", label: "Price" },
          { kind: "text", key: "period", label: "Period" },
          { kind: "textarea", key: "description", label: "Description" },
          { kind: "text", key: "icon", label: "Icon" },
          {
            kind: "select",
            key: "tone",
            label: "Tone",
            options: ["sky", "leaf", "amber"],
          },
          { kind: "text", key: "features", label: "Features", list: true },
          { kind: "text", key: "cta_label", label: "CTA label" },
          { kind: "url", key: "cta_href", label: "CTA link" },
          { kind: "toggle", key: "highlighted", label: "Highlighted" },
          { kind: "text", key: "ribbon", label: "Ribbon text" },
        ],
      },
    ],
  },
  reach: {
    label: "Reach",
    fields: [
      { kind: "text", key: "eyebrow", label: "Eyebrow" },
      { kind: "text", key: "heading", label: "Heading" },
      { kind: "textarea", key: "lead", label: "Lead" },
      {
        kind: "text",
        key: "stats",
        label: "Stats",
        list: true,
        itemFields: [
          { kind: "text", key: "value", label: "Value" },
          { kind: "text", key: "label", label: "Label" },
        ],
      },
      {
        kind: "text",
        key: "items",
        label: "Items",
        list: true,
        itemFields: [
          { kind: "text", key: "label", label: "Label" },
          { kind: "text", key: "value", label: "Value" },
          { kind: "number", key: "pct", label: "Bar percent" },
          { kind: "text", key: "flag", label: "Flag" },
        ],
      },
    ],
  },
  life: {
    label: "Life",
    fields: [
      { kind: "text", key: "eyebrow", label: "Eyebrow" },
      { kind: "text", key: "heading", label: "Heading" },
      { kind: "textarea", key: "lead", label: "Lead" },
      { kind: "group", key: "cta", label: "Call to action", fields: ctaFields },
      {
        kind: "text",
        key: "gallery",
        label: "Gallery",
        list: true,
        itemFields: [
          { kind: "image", key: "media_url", label: "Photo" },
          { kind: "text", key: "caption", label: "Caption" },
          { kind: "text", key: "slot", label: "Image slot key" },
        ],
      },
    ],
  },
  paper_cta: {
    label: "Paper CTA",
    fields: [
      { kind: "text", key: "eyebrow", label: "Eyebrow" },
      { kind: "text", key: "heading", label: "Heading" },
      { kind: "textarea", key: "body", label: "Body" },
      { kind: "group", key: "cta", label: "Call to action", fields: ctaFields },
      {
        kind: "text",
        key: "links",
        label: "Explore links",
        list: true,
        itemFields: [
          { kind: "text", key: "icon", label: "Icon" },
          {
            kind: "select",
            key: "tone",
            label: "Tone",
            options: ["leaf", "sky", "amb", "cor", "vio"],
          },
          { kind: "text", key: "title", label: "Title" },
          { kind: "textarea", key: "body", label: "Body" },
          { kind: "url", key: "href", label: "Link" },
        ],
      },
    ],
  },
  contact: {
    label: "Contact",
    fields: [
      {
        kind: "select",
        key: "layout",
        label: "Layout",
        options: ["band", "page"],
      },
      { kind: "text", key: "eyebrow", label: "Eyebrow" },
      { kind: "text", key: "heading", label: "Heading" },
      { kind: "textarea", key: "body", label: "Body" },
      { kind: "text", key: "phone", label: "Phone" },
      { kind: "text", key: "email", label: "Email" },
      { kind: "textarea", key: "address", label: "Address" },
      { kind: "url", key: "map_url", label: "Map URL" },
      { kind: "toggle", key: "form_enabled", label: "Show map" },
      { kind: "toggle", key: "top_pad", label: "Extra top padding (standalone page)" },
      {
        kind: "group",
        key: "primary_btn",
        label: "Primary button",
        fields: [
          { kind: "text", key: "label", label: "Label" },
          { kind: "url", key: "href", label: "Link" },
          { kind: "text", key: "icon", label: "Icon name" },
        ],
      },
      {
        kind: "group",
        key: "secondary_btn",
        label: "Secondary button",
        fields: [
          { kind: "text", key: "label", label: "Label" },
          { kind: "url", key: "href", label: "Link" },
        ],
      },
      {
        kind: "group",
        key: "form",
        label: "Form (page layout)",
        fields: [
          {
            kind: "text",
            key: "fields",
            label: "Fields",
            list: true,
            itemFields: [
              { kind: "text", key: "key", label: "Field key" },
              { kind: "text", key: "label", label: "Label" },
              {
                kind: "select",
                key: "kind",
                label: "Kind",
                options: ["text", "email", "select", "textarea"],
              },
              { kind: "text", key: "placeholder", label: "Placeholder" },
              { kind: "text", key: "hint", label: "Hint" },
              { kind: "toggle", key: "required", label: "Required" },
              { kind: "toggle", key: "half", label: "Half width" },
            ],
          },
          { kind: "text", key: "submit_label", label: "Submit label" },
          { kind: "textarea", key: "footnote", label: "Footnote" },
          {
            kind: "group",
            key: "success",
            label: "Success panel",
            fields: [
              { kind: "text", key: "title", label: "Title" },
              { kind: "textarea", key: "body", label: "Body" },
              { kind: "text", key: "cta_label", label: "WhatsApp CTA label" },
            ],
          },
        ],
      },
      {
        kind: "text",
        key: "details",
        label: "Direct contact rows",
        list: true,
        itemFields: [
          { kind: "text", key: "icon", label: "Icon name" },
          { kind: "text", key: "label", label: "Label" },
          { kind: "text", key: "value", label: "Value" },
          { kind: "url", key: "href", label: "Link" },
        ],
      },
      {
        kind: "text",
        key: "hours",
        label: "Office hours",
        list: true,
        itemFields: [
          { kind: "text", key: "days", label: "Days" },
          { kind: "text", key: "time", label: "Time" },
        ],
      },
      { kind: "textarea", key: "hours_note", label: "Hours note" },
      {
        kind: "group",
        key: "office",
        label: "Visit us card",
        fields: [
          { kind: "text", key: "heading", label: "Heading" },
          { kind: "image", key: "photo_url", label: "Office photo" },
        ],
      },
      { kind: "text", key: "whatsapp", label: "Team WhatsApp number" },
    ],
  },
  footer: {
    label: "Footer",
    fields: [
      {
        kind: "group",
        key: "brand",
        label: "Brand",
        fields: [
          { kind: "text", key: "name", label: "Name" },
          { kind: "text", key: "tagline", label: "Tagline" },
          { kind: "image", key: "logo_url", label: "Logo" },
          { kind: "text", key: "blurb_title", label: "Blurb title" },
          { kind: "textarea", key: "blurb", label: "Blurb" },
        ],
      },
      {
        kind: "text",
        key: "columns",
        label: "Columns",
        list: true,
        itemFields: [
          { kind: "text", key: "heading", label: "Heading" },
          {
            kind: "text",
            key: "links",
            label: "Links",
            list: true,
            itemFields: linkFields,
          },
        ],
      },
      {
        kind: "text",
        key: "social",
        label: "Social",
        list: true,
        itemFields: [
          { kind: "text", key: "icon", label: "Icon name" },
          { kind: "url", key: "href", label: "Link" },
        ],
      },
      { kind: "textarea", key: "copyright", label: "Copyright" },
      { kind: "textarea", key: "legal", label: "Legal line" },
      {
        kind: "text",
        key: "legal_links",
        label: "Legal links",
        list: true,
        itemFields: linkFields,
      },
      {
        kind: "text",
        key: "utility_links",
        label: "Utility links",
        list: true,
        itemFields: linkFields,
      },
    ],
  },
  band_table: {
    label: "Band scale table",
    fields: [
      { kind: "text", key: "eyebrow", label: "Eyebrow" },
      { kind: "text", key: "heading", label: "Heading" },
      { kind: "textarea", key: "lead", label: "Lead" },
      { kind: "number", key: "head_mb", label: "Heading bottom spacing (px)" },
      {
        kind: "text",
        key: "rows",
        label: "Band rows",
        list: true,
        itemFields: [
          { kind: "text", key: "band", label: "Band score" },
          { kind: "text", key: "color", label: "Badge background" },
          { kind: "text", key: "text_color", label: "Badge text colour" },
          { kind: "text", key: "title", label: "Title" },
          { kind: "textarea", key: "description", label: "Description" },
          { kind: "textarea", key: "used_for", label: "Where it is required" },
        ],
      },
      { kind: "text", key: "notes", label: "Footnotes", list: true },
      { kind: "text", key: "pad_top", label: "Padding top (px)" },
      { kind: "text", key: "pad_bottom", label: "Padding bottom (px)" },
    ],
  },
  faq: {
    label: "FAQ",
    fields: [
      { kind: "text", key: "eyebrow", label: "Eyebrow" },
      { kind: "text", key: "heading", label: "Heading" },
      {
        kind: "text",
        key: "items",
        label: "Questions",
        list: true,
        itemFields: [
          { kind: "text", key: "q", label: "Question" },
          { kind: "textarea", key: "a", label: "Answer" },
          { kind: "toggle", key: "open", label: "Open by default" },
        ],
      },
    ],
  },
  course_grid: {
    label: "Course grid",
    fields: [
      { kind: "text", key: "eyebrow", label: "Eyebrow" },
      { kind: "text", key: "heading", label: "Heading" },
      { kind: "textarea", key: "lead", label: "Lead" },
      {
        kind: "text",
        key: "courses",
        label: "Courses",
        list: true,
        itemFields: [
          { kind: "text", key: "icon", label: "Icon name" },
          {
            kind: "select",
            key: "icon_tone",
            label: "Icon colour",
            options: ["leaf", "sky", "amber", "coral", "vio"],
          },
          { kind: "text", key: "name", label: "Name" },
          { kind: "text", key: "price", label: "Price" },
          { kind: "text", key: "period", label: "Period" },
          { kind: "textarea", key: "blurb", label: "Blurb" },
          {
            kind: "text",
            key: "features",
            label: "Features",
            list: true,
            itemFields: [
              { kind: "text", key: "text", label: "Feature" },
              { kind: "toggle", key: "included", label: "Included" },
            ],
          },
          { kind: "text", key: "cta_label", label: "CTA label" },
          { kind: "url", key: "cta_href", label: "CTA link" },
          { kind: "toggle", key: "highlighted", label: "Highlighted" },
          { kind: "text", key: "ribbon", label: "Ribbon" },
        ],
      },
      { kind: "textarea", key: "footnote", label: "Footnote" },
    ],
  },
  uni_filter: {
    label: "University directory",
    fields: [
      { kind: "text", key: "eyebrow", label: "Eyebrow" },
      { kind: "text", key: "heading", label: "Heading" },
      { kind: "textarea", key: "lead", label: "Lead" },
      {
        kind: "text",
        key: "universities",
        label: "Universities",
        list: true,
        itemFields: [
          { kind: "text", key: "name", label: "Name" },
          { kind: "text", key: "country", label: "Country" },
          { kind: "text", key: "flag", label: "Flag emoji" },
          { kind: "text", key: "course", label: "Course line" },
          { kind: "text", key: "city", label: "City" },
          { kind: "text", key: "tuition", label: "Tuition / year" },
          { kind: "text", key: "intake", label: "Intakes" },
          { kind: "text", key: "per_skill", label: "Per-skill rule" },
          { kind: "text", key: "ielts", label: "IELTS" },
          { kind: "text", key: "toefl", label: "TOEFL" },
          { kind: "text", key: "rank", label: "QS rank" },
          { kind: "textarea", key: "note", label: "Note" },
          { kind: "image", key: "photo_url", label: "Campus photo" },
        ],
      },
    ],
  },
  data_table: {
    label: "Data table",
    fields: [
      { kind: "text", key: "eyebrow", label: "Eyebrow" },
      { kind: "text", key: "heading", label: "Heading" },
      { kind: "textarea", key: "intro", label: "Lead" },
      { kind: "text", key: "table_label", label: "Table label" },
      ...tableDataEditorFields,
      { kind: "textarea", key: "footnote", label: "Footnote" },
      { kind: "text", key: "anchor_id", label: "Anchor id" },
      { kind: "text", key: "pad_top", label: "Padding top (px)" },
      { kind: "text", key: "pad_bottom", label: "Padding bottom (px)" },
    ],
  },
  moments: {
    label: "Moments gallery",
    fields: [
      { kind: "text", key: "eyebrow", label: "Eyebrow" },
      { kind: "text", key: "heading", label: "Heading" },
      { kind: "textarea", key: "lead", label: "Lead" },
      {
        kind: "text",
        key: "items",
        label: "Moments",
        list: true,
        itemFields: [
          {
            kind: "select",
            key: "size",
            label: "Tile size",
            options: ["a", "b", "c", "d", "e", "f", "g"],
          },
          { kind: "image", key: "media_url", label: "Photo" },
          { kind: "text", key: "caption", label: "Caption" },
          { kind: "text", key: "sub", label: "Sub-caption" },
        ],
      },
      { kind: "textarea", key: "footnote", label: "Footnote" },
    ],
  },
  map_block: {
    label: "Map block",
    fields: [
      { kind: "text", key: "eyebrow", label: "Eyebrow" },
      { kind: "text", key: "heading", label: "Heading" },
      { kind: "textarea", key: "lead", label: "Lead" },
      { kind: "text", key: "min_height", label: "Min height (px)" },
      {
        kind: "text",
        key: "dots",
        label: "Ping dots",
        list: true,
        itemFields: [
          { kind: "text", key: "x", label: "Left (%)" },
          { kind: "text", key: "y", label: "Top (%)" },
          { kind: "text", key: "size", label: "Size (px)" },
          { kind: "text", key: "delay", label: "Pulse delay (s)" },
          { kind: "text", key: "color", label: "Colour" },
        ],
      },
      {
        kind: "group",
        key: "marker",
        label: "Labelled marker",
        fields: [
          { kind: "text", key: "x", label: "Left (%)" },
          { kind: "text", key: "y", label: "Top (%)" },
          { kind: "text", key: "label", label: "Label" },
        ],
      },
    ],
  },
  job_list: {
    label: "Job list",
    fields: [
      { kind: "text", key: "eyebrow", label: "Eyebrow" },
      { kind: "text", key: "heading", label: "Heading" },
      { kind: "textarea", key: "lead", label: "Lead" },
      { kind: "toggle", key: "mid", label: "Centre the heading" },
      {
        kind: "text",
        key: "jobs",
        label: "Roles",
        list: true,
        itemFields: [
          { kind: "text", key: "id", label: "Role id" },
          { kind: "text", key: "title", label: "Title" },
          { kind: "text", key: "dept", label: "Department" },
          { kind: "text", key: "dept_icon", label: "Dept icon" },
          { kind: "text", key: "office", label: "Office" },
          { kind: "text", key: "office_flag", label: "Office flag" },
          { kind: "text", key: "contract", label: "Contract" },
          { kind: "text", key: "ctc", label: "Salary tag" },
          { kind: "textarea", key: "need", label: "What we need" },
          { kind: "text", key: "posted", label: "Posted" },
          { kind: "text", key: "band", label: "Band" },
        ],
      },
      {
        kind: "group",
        key: "empty",
        label: "Empty state",
        fields: [
          { kind: "text", key: "heading", label: "Heading" },
          { kind: "textarea", key: "body", label: "Body" },
          { kind: "text", key: "cta_label", label: "CTA label" },
          { kind: "url", key: "cta_href", label: "CTA link" },
        ],
      },
    ],
  },
  job_form: {
    label: "Job application form",
    fields: [
      { kind: "text", key: "eyebrow", label: "Eyebrow" },
      { kind: "text", key: "heading", label: "Heading" },
      { kind: "textarea", key: "lead", label: "Lead" },
      { kind: "text", key: "tips_heading", label: "Tips card title" },
      {
        kind: "text",
        key: "tips",
        label: "Tips",
        list: true,
        itemFields: [
          { kind: "text", key: "title", label: "Title" },
          { kind: "textarea", key: "body", label: "Body" },
        ],
      },
      { kind: "textarea", key: "note", label: "Aside note" },
      {
        kind: "text",
        key: "roles",
        label: "Roles",
        list: true,
        itemFields: [
          { kind: "text", key: "id", label: "Role id" },
          { kind: "text", key: "title", label: "Title" },
        ],
      },
      {
        kind: "text",
        key: "offices",
        label: "Offices",
        list: true,
        itemFields: [
          { kind: "text", key: "id", label: "Office id" },
          { kind: "text", key: "label", label: "Label" },
        ],
      },
      {
        kind: "text",
        key: "countries",
        label: "Countries",
        list: true,
        itemFields: [{ kind: "text", key: "label", label: "Country" }],
      },
      {
        kind: "text",
        key: "examiner_options",
        label: "Examiner statuses",
        list: true,
        itemFields: [{ kind: "text", key: "label", label: "Status" }],
      },
      { kind: "text", key: "submit_label", label: "Submit label" },
      { kind: "textarea", key: "footnote", label: "Footnote" },
      {
        kind: "group",
        key: "success",
        label: "Success panel",
        fields: [
          { kind: "text", key: "title", label: "Title" },
          { kind: "textarea", key: "body", label: "Body" },
          { kind: "text", key: "cta_label", label: "WhatsApp CTA label" },
        ],
      },
      { kind: "text", key: "whatsapp", label: "HR WhatsApp number" },
    ],
  },
  blog_grid: {
    label: "Blog grid",
    fields: [
      {
        kind: "select",
        key: "variant",
        label: "Variant",
        options: ["tight", "paper", "dark"],
      },
      {
        kind: "select",
        key: "source",
        label: "Posts source (live = CMS posts API)",
        options: ["seeded", "live"],
      },
      {
        kind: "text",
        key: "posts",
        label: "Posts",
        list: true,
        itemFields: [
          { kind: "text", key: "slug", label: "Slug" },
          { kind: "text", key: "title", label: "Title" },
          { kind: "text", key: "category", label: "Category" },
          { kind: "textarea", key: "excerpt", label: "Excerpt" },
          { kind: "text", key: "author", label: "Author" },
          { kind: "text", key: "date", label: "Date (ISO)" },
          { kind: "text", key: "read_minutes", label: "Minutes to read" },
          { kind: "toggle", key: "featured", label: "Featured" },
          { kind: "image", key: "hero_url", label: "Hero image" },
        ],
      },
      {
        kind: "group",
        key: "empty",
        label: "Empty state",
        fields: [
          { kind: "text", key: "title", label: "Title" },
          { kind: "text", key: "body", label: "Body" },
        ],
      },
    ],
  },
  blog_filter: {
    label: "Blog filter pills",
    fields: [
      { kind: "text", key: "eyebrow", label: "Eyebrow" },
      { kind: "text", key: "heading", label: "Heading" },
      { kind: "textarea", key: "lead", label: "Lead" },
      { kind: "text", key: "all_label", label: "All-pill label" },
      {
        kind: "select",
        key: "source",
        label: "Categories source (live = blog categories API)",
        options: ["seeded", "live"],
      },
      {
        kind: "text",
        key: "categories",
        label: "Categories",
        list: true,
        itemFields: [{ kind: "text", key: "label", label: "Label" }],
      },
    ],
  },
  animated_hero: {
    label: "Animated page hero",
    fields: [
      { kind: "text", key: "tint", label: "Accent colour" },
      { kind: "text", key: "eyebrow", label: "Eyebrow" },
      { kind: "textarea", key: "heading", label: "Heading" },
      { kind: "textarea", key: "lead", label: "Lead" },
      { kind: "group", key: "primary_btn", label: "Primary button", fields: [
        { kind: "text", key: "label", label: "Label" },
        { kind: "url", key: "href", label: "Link" },
        { kind: "text", key: "icon", label: "Icon" },
        { kind: "select", key: "style", label: "Style", options: ["white", "line"] },
      ] },
      { kind: "group", key: "secondary_btn", label: "Secondary button", fields: [
        { kind: "text", key: "label", label: "Label" },
        { kind: "url", key: "href", label: "Link" },
        { kind: "text", key: "icon", label: "Icon" },
        { kind: "select", key: "style", label: "Style", options: ["white", "line"] },
      ] },
      { kind: "select", key: "fx", label: "Visual", options: ["exams", "courses", "abroad", "medical", "blog", "about", "careers"] },
      { kind: "group", key: "exam_stage", label: "Exam visual content", fields: [
        { kind: "text", key: "timer_label", label: "Timer label" },
        { kind: "text", key: "timer_questions_label", label: "Timer questions label" },
        { kind: "text", key: "answer_sheet_label", label: "Answer-sheet label" },
        { kind: "number", key: "answer_count", label: "Answer-sheet rows" },
        { kind: "text", key: "cefr_label", label: "CEFR card label" },
        { kind: "text", key: "cefr_levels", label: "CEFR levels", list: true },
        { kind: "text", key: "exams", label: "Exams", list: true, itemFields: [
          { kind: "text", key: "name", label: "Exam name" },
          { kind: "text", key: "value", label: "Score shown" },
          { kind: "number", key: "progress", label: "Dial progress (0–1)" },
          { kind: "text", key: "scale", label: "Scale explanation" },
          { kind: "text", key: "cefr", label: "CEFR level" },
          { kind: "text", key: "cefr_label", label: "CEFR description" },
          { kind: "text", key: "skills", label: "Skill scores", list: true, itemFields: [
            { kind: "text", key: "name", label: "Skill" },
            { kind: "text", key: "score", label: "Score" },
            { kind: "number", key: "percent", label: "Bar percent" },
          ] },
        ] },
      ] },
      { kind: "text", key: "stats", label: "Stats", list: true, itemFields: [
        { kind: "text", key: "value", label: "Value" },
        { kind: "text", key: "label", label: "Label" },
        { kind: "text", key: "prefix", label: "Prefix" },
        { kind: "text", key: "suffix", label: "Suffix" },
      ] },
      { kind: "text", key: "marquee", label: "Ticker phrases", list: true },
    ],
  },
  where_next: {
    label: "Where next",
    fields: [
      { kind: "text", key: "heading", label: "Heading" },
      { kind: "text", key: "items", label: "Links", list: true, itemFields: [
        { kind: "text", key: "title", label: "Title" },
        { kind: "textarea", key: "body", label: "Body" },
        { kind: "url", key: "href", label: "Link" },
        { kind: "text", key: "icon", label: "Icon" },
      ] },
    ],
  },
  legal_page: {
    label: "Legal page",
    fields: [
      { kind: "text", key: "eyebrow", label: "Eyebrow" },
      { kind: "text", key: "heading", label: "Heading" },
      { kind: "textarea", key: "lead", label: "Lead" },
      { kind: "text", key: "blocks", label: "Blocks", list: true, itemFields: [
        { kind: "text", key: "title", label: "Title" },
        { kind: "textarea", key: "body", label: "Body" },
      ] },
    ],
  },
  not_found: {
    label: "404 content",
    fields: [
      { kind: "text", key: "eyebrow", label: "Eyebrow" },
      { kind: "text", key: "heading", label: "Heading" },
      { kind: "textarea", key: "lead", label: "Lead" },
      { kind: "text", key: "items", label: "Links", list: true, itemFields: [
        { kind: "text", key: "title", label: "Title" },
        { kind: "textarea", key: "body", label: "Body" },
        { kind: "url", key: "href", label: "Link" },
        { kind: "text", key: "icon", label: "Icon" },
      ] },
    ],
  },
  home_hero_interactive: { label: "Animated homepage hero", fields: [
    { kind: "text", key: "liveBadgeText", label: "Live badge" },
    { kind: "text", key: "headingStart", label: "Heading before rotating phrase" },
    { kind: "text", key: "rotatingPhrases", label: "Rotating phrases", list: true },
    { kind: "textarea", key: "lead", label: "Lead paragraph" },
    { kind: "text", key: "placementLabel", label: "Placement button label" },
    { kind: "url", key: "placementHref", label: "Placement-test link" },
    { kind: "text", key: "packageLabel", label: "Package button label" },
    { kind: "url", key: "packageHref", label: "Package-builder link" },
    { kind: "text", key: "heroStats", label: "Hero stats", list: true, itemFields: [
      { kind: "number", key: "to", label: "Count to" },
      { kind: "number", key: "decimals", label: "Decimals" },
      { kind: "text", key: "prefix", label: "Prefix" },
      { kind: "text", key: "suffix", label: "Suffix" },
      { kind: "text", key: "label", label: "Label" },
    ] },
    { kind: "image", key: "teacherPhotoUrl", label: "Teacher photo" },
    { kind: "image", key: "brandLogoUrl", label: "Boarding-pass logo" },
    { kind: "text", key: "teacherName", label: "Teacher name" },
    { kind: "text", key: "teacherPhotoAlt", label: "Teacher photo alt text" },
    { kind: "text", key: "liveClassTitle", label: "Live class title" },
    { kind: "text", key: "liveTagText", label: "Live tag text" },
    { kind: "text", key: "liveTiles", label: "Student video tiles", list: true, itemFields: [
      { kind: "text", key: "initials", label: "Initials" },
      { kind: "text", key: "name", label: "Name" },
      { kind: "text", key: "color", label: "Avatar colour" },
    ] },
    { kind: "text", key: "chatMessageSources", label: "Rotating chat messages", list: true, itemFields: [
      { kind: "text", key: "author", label: "Author" },
      { kind: "textarea", key: "text", label: "Message" },
      { kind: "toggle", key: "teacher", label: "Teacher message" },
    ] },
    { kind: "text", key: "reactionSources", label: "Reaction icons", list: true, itemFields: [
      { kind: "text", key: "icon", label: "Icon" },
      { kind: "text", key: "color", label: "Colour" },
    ] },
    { kind: "text", key: "bandCardLabel", label: "Band card label" },
    { kind: "text", key: "bandValues", label: "Rotating band values", list: true },
    { kind: "text", key: "ticketBrandLabel", label: "Ticket brand label" },
    { kind: "text", key: "originCode", label: "Origin airport code" },
    { kind: "text", key: "originCity", label: "Origin city" },
    { kind: "text", key: "passengerName", label: "Passenger name" },
    { kind: "text", key: "passengerLabel", label: "Passenger label" },
    { kind: "text", key: "ticketBandLabel", label: "Ticket band label" },
    { kind: "text", key: "seatLabel", label: "Seat label" },
    { kind: "text", key: "programmeLabel", label: "Programme label" },
    { kind: "text", key: "tickets", label: "Rotating tickets", list: true, itemFields: [
      { kind: "text", key: "code", label: "Airport code" },
      { kind: "text", key: "city", label: "City" },
      { kind: "text", key: "course", label: "Course" },
      { kind: "text", key: "band", label: "Band" },
      { kind: "text", key: "seat", label: "Seat" },
    ] },
    { kind: "text", key: "interviewTitle", label: "Interview title" },
    { kind: "text", key: "interviewerLine", label: "Interviewer line" },
    { kind: "text", key: "cueCardLabel", label: "Cue-card label" },
    { kind: "text", key: "cueCards", label: "Cue cards", list: true },
    { kind: "text", key: "recordingText", label: "Recording text" },
    { kind: "text", key: "joiners", label: "Joiner notifications", list: true, itemFields: [
      { kind: "text", key: "name", label: "Name" },
      { kind: "text", key: "place", label: "Place" },
      { kind: "text", key: "action", label: "Action" },
    ] },
    { kind: "text", key: "joinerAvatars", label: "Joiner avatars", list: true, itemFields: [
      { kind: "text", key: "label", label: "Label" },
      { kind: "text", key: "color", label: "Colour" },
    ] },
    { kind: "text", key: "joinerOverflowLabel", label: "Joiner overflow label" },
    { kind: "text", key: "marqueeDestinations", label: "Destination marquee", list: true, itemFields: [
      { kind: "text", key: "city", label: "City" },
      { kind: "text", key: "code", label: "Code" },
      { kind: "text", key: "requirement", label: "Requirement" },
    ] },
  ] },
  journey: { label: "Student journey", fields: [
    { kind: "text", key: "eyebrow", label: "Eyebrow" },
    { kind: "text", key: "headingStart", label: "Heading start" },
    { kind: "text", key: "headingEmphasis", label: "Heading emphasis" },
    { kind: "text", key: "headingEnd", label: "Heading end" },
    { kind: "textarea", key: "lead", label: "Lead" },
    { kind: "text", key: "steps", label: "Steps", list: true, itemFields: [
      { kind: "text", key: "icon", label: "Icon" },
      { kind: "text", key: "title", label: "Title" },
      { kind: "textarea", key: "body", label: "Body" },
      { kind: "text", key: "miniIcon", label: "Mini icon" },
      { kind: "text", key: "mini", label: "Mini metric" },
    ] },
  ] },
  testimonial_scroll: { label: "Testimonials scroll", fields: [
    { kind: "text", key: "eyebrow", label: "Eyebrow" },
    { kind: "text", key: "headingStart", label: "Heading start" },
    { kind: "text", key: "headingEmphasis", label: "Heading emphasis" },
    { kind: "text", key: "headingEnd", label: "Heading end" },
    { kind: "textarea", key: "lead", label: "Lead" },
    { kind: "text", key: "bandLabel", label: "Band label" },
    { kind: "text", key: "progressPrefix", label: "Progress prefix" },
    { kind: "text", key: "verifiedLabel", label: "Verified label" },
    { kind: "text", key: "testimonials", label: "Testimonials", list: true, itemFields: [
      { kind: "text", key: "id", label: "ID" },
      { kind: "text", key: "name", label: "Name" },
      { kind: "text", key: "from", label: "From" },
      { kind: "text", key: "outcome", label: "Outcome" },
      { kind: "number", key: "start", label: "Starting band" },
      { kind: "number", key: "end", label: "Final band" },
      { kind: "select", key: "status", label: "Status", options: ["published", "draft"] },
      { kind: "toggle", key: "featured", label: "Featured" },
      { kind: "textarea", key: "quote", label: "Quote" },
    ] },
  ] },
  course_rail: { label: "Course rail", fields: [
    { kind: "text", key: "eyebrow", label: "Eyebrow" },
    { kind: "text", key: "headingStart", label: "Heading start" },
    { kind: "text", key: "headingEmphasis", label: "Heading emphasis" },
    { kind: "text", key: "headingEnd", label: "Heading end" },
    { kind: "url", key: "courseHref", label: "Course link" },
    { kind: "url", key: "packageHref", label: "Package link" },
    { kind: "text", key: "cardCtaLabel", label: "Course card CTA" },
    { kind: "text", key: "levelPrefix", label: "Level prefix" },
    { kind: "text", key: "weeksSuffix", label: "Weeks suffix" },
    { kind: "text", key: "endTitle", label: "Final card title" },
    { kind: "textarea", key: "endBody", label: "Final card body" },
    { kind: "text", key: "endBadges", label: "Final card badges", list: true },
    { kind: "text", key: "endCtaLabel", label: "Final card CTA" },
    { kind: "text", key: "courses", label: "Courses", list: true, itemFields: [
      { kind: "text", key: "id", label: "ID" },
      { kind: "text", key: "name", label: "Name" },
      { kind: "url", key: "href", label: "Course link" },
      { kind: "text", key: "tier", label: "Tier" },
      { kind: "text", key: "level", label: "Level" },
      { kind: "number", key: "weeks", label: "Weeks" },
      { kind: "text", key: "price", label: "Price" },
      { kind: "select", key: "status", label: "Status", options: ["published", "draft"] },
      { kind: "textarea", key: "blurb", label: "Blurb" },
    ] },
  ] },
  course_finder: {
    label: "Course finder",
    fields: [
      { kind: "text", key: "eyebrow", label: "Eyebrow" },
      { kind: "textarea", key: "heading", label: "Heading" },
      { kind: "textarea", key: "lead", label: "Lead" },
    ],
  },
  course_catalogue: {
    label: "Course catalogue",
    fields: [
      { kind: "text", key: "eyebrow", label: "Eyebrow" },
      { kind: "textarea", key: "heading", label: "Heading" },
      { kind: "textarea", key: "lead", label: "Lead" },
    ],
  },
  week_plan: {
    label: "A week on each plan",
    fields: [
      { kind: "text", key: "eyebrow", label: "Eyebrow" },
      { kind: "textarea", key: "heading", label: "Heading" },
      { kind: "textarea", key: "lead", label: "Lead" },
    ],
  },
  package_teaser: { label: "Package teaser", fields: [
    { kind: "text", key: "eyebrow", label: "Eyebrow" },
    { kind: "textarea", key: "heading", label: "Heading" },
    { kind: "textarea", key: "lead", label: "Lead" },
  ] },
  package_builder: { label: "Package builder", fields: [
    { kind: "select", key: "initialExam", label: "Initial exam", options: ["ielts", "toefl", "oet"] },
    { kind: "text", key: "initialPack", label: "Initial class count" },
  ] },
  package_services: { label: "Package services", fields: [
    { kind: "text", key: "eyebrow", label: "Eyebrow" },
    { kind: "textarea", key: "heading", label: "Heading" },
    { kind: "textarea", key: "lead", label: "Lead" },
  ] },
  results_experience: { label: "Results experience", fields: [
    { kind: "text", key: "certificates", label: "Certificates", list: true, itemFields: [
      { kind: "text", key: "name", label: "Student" },
      { kind: "text", key: "overall", label: "Overall band" },
      { kind: "textarea", key: "turning_point", label: "Turning point" },
    ] },
  ] },
  photo_band: {
    label: "Photo band",
    fields: [
      { kind: "text", key: "columns", label: "Columns" },
      { kind: "text", key: "items", label: "Photos", list: true, itemFields: [
        { kind: "image", key: "media_url", label: "Photo" },
        { kind: "text", key: "placeholder", label: "Placeholder" },
        { kind: "text", key: "caption", label: "Caption" },
        { kind: "text", key: "sub", label: "Sub-caption" },
      ] },
    ],
  },
  package_hero: {
    label: "Package hero",
    fields: [
      { kind: "text", key: "eyebrow", label: "Eyebrow" },
      { kind: "textarea", key: "heading", label: "Heading" },
      { kind: "textarea", key: "lead", label: "Lead" },
      { kind: "text", key: "primary_label", label: "Primary label" },
      { kind: "text", key: "secondary_label", label: "Secondary label" },
    ],
  },
  auth_page: {
    label: "Auth page",
    fields: [
      {
        kind: "group",
        key: "brand",
        label: "Brand",
        fields: [
          { kind: "text", key: "name", label: "Name" },
          { kind: "text", key: "tagline", label: "Tagline" },
          { kind: "image", key: "logo_url", label: "Logo" },
          { kind: "url", key: "href", label: "Link" },
        ],
      },
      {
        kind: "group",
        key: "back_link",
        label: "Back link",
        fields: [
          { kind: "text", key: "label", label: "Label" },
          { kind: "url", key: "href", label: "Link" },
        ],
      },
      {
        kind: "group",
        key: "aside",
        label: "Aside panel",
        fields: [
          { kind: "text", key: "eyebrow", label: "Eyebrow" },
          { kind: "textarea", key: "heading", label: "Heading" },
          { kind: "textarea", key: "lead", label: "Lead" },
          {
            kind: "text",
            key: "features",
            label: "Features",
            list: true,
            itemFields: [
              { kind: "text", key: "icon", label: "Icon name" },
              { kind: "text", key: "title", label: "Title" },
              { kind: "textarea", key: "body", label: "Body" },
            ],
          },
          {
            kind: "group",
            key: "quote",
            label: "Quote",
            fields: [
              { kind: "textarea", key: "text", label: "Text" },
              { kind: "text", key: "author", label: "Author" },
            ],
          },
        ],
      },
      {
        kind: "text",
        key: "roles",
        label: "Sign-in roles",
        list: true,
        itemFields: [
          { kind: "text", key: "key", label: "Key" },
          { kind: "text", key: "name", label: "Name" },
          { kind: "text", key: "icon", label: "Icon name" },
          { kind: "text", key: "sub", label: "Sub-line" },
        ],
      },
      {
        kind: "group",
        key: "signin",
        label: "Sign-in mode",
        fields: [
          { kind: "text", key: "heading", label: "Heading" },
          { kind: "textarea", key: "lead", label: "Lead" },
          {
            kind: "text",
            key: "sso",
            label: "SSO buttons",
            list: true,
            itemFields: [
              { kind: "text", key: "provider", label: "Provider" },
              { kind: "text", key: "icon", label: "Icon name" },
            ],
          },
          { kind: "textarea", key: "demo_note", label: "Demo note" },
          { kind: "text", key: "footer_text", label: "Footer text" },
          {
            kind: "group",
            key: "footer_link",
            label: "Footer link",
            fields: [
              { kind: "text", key: "label", label: "Label" },
              { kind: "text", key: "mode", label: "Mode (login/signup/forgot)" },
            ],
          },
        ],
      },
      {
        kind: "group",
        key: "signup",
        label: "Sign-up mode",
        fields: [
          { kind: "text", key: "heading", label: "Heading" },
          { kind: "textarea", key: "lead", label: "Lead" },
          {
            kind: "text",
            key: "countries",
            label: "Countries",
            list: true,
            itemFields: [{ kind: "text", key: "label", label: "Label" }],
          },
          {
            kind: "text",
            key: "languages",
            label: "First languages",
            list: true,
            itemFields: [{ kind: "text", key: "label", label: "Label" }],
          },
          {
            kind: "text",
            key: "exams",
            label: "Exams",
            list: true,
            itemFields: [
              { kind: "text", key: "value", label: "Value" },
              { kind: "text", key: "label", label: "Label" },
            ],
          },
          {
            kind: "text",
            key: "plans",
            label: "Course plans",
            list: true,
            itemFields: [
              { kind: "text", key: "value", label: "Value" },
              { kind: "text", key: "label", label: "Label" },
            ],
          },
          { kind: "textarea", key: "terms", label: "Terms text" },
          { kind: "text", key: "submit_label", label: "Submit label" },
          { kind: "text", key: "footer_text", label: "Footer text" },
          {
            kind: "group",
            key: "footer_link",
            label: "Footer link",
            fields: [
              { kind: "text", key: "label", label: "Label" },
              { kind: "text", key: "mode", label: "Mode (login/signup/forgot)" },
            ],
          },
        ],
      },
      {
        kind: "group",
        key: "forgot",
        label: "Reset mode",
        fields: [
          { kind: "text", key: "heading", label: "Heading" },
          { kind: "textarea", key: "lead", label: "Lead" },
          { kind: "text", key: "cta_label", label: "CTA label" },
          { kind: "text", key: "cta_href", label: "CTA link" },
        ],
      },
    ],
  },
};

export const SECTION_TYPES = Object.keys(SECTION_REGISTRY);
