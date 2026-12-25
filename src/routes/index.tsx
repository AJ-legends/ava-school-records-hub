import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { RecordsApp } from "@/components/records-app";

export const Route = createFileRoute("/")({
  validateSearch: z.object({
    view: z.string().optional(),
    q: z.string().optional(),
    filter: z.string().optional(),
    gender: z.string().optional(),
    yearFrom: z.string().optional(),
    yearTo: z.string().optional(),
    exitType: z.string().optional(),
    eligibility: z.string().optional(),
    entrance: z.string().optional(),
    sort: z.string().optional(),
    page: z.number().optional(),
    pageSize: z.number().optional(),
  }),
  head: () => ({
    meta: [
      { title: "AVA Records — School records, clearly managed" },
      {
        name: "description",
        content: "A focused school records workspace for admissions, student exits, and testimonials.",
      },
      { property: "og:title", content: "AVA Records" },
      {
        property: "og:description",
        content: "A focused school records workspace for admissions, student exits, and testimonials.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RecordsApp,
});