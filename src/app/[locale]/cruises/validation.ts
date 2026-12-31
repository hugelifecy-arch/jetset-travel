import { zodResolver } from "@hookform/resolvers/zod";
import type { Resolver } from "react-hook-form";
import type { z } from "zod";
import { createCruiseSchema } from "../../../lib/cruise-schema.ts";

/* Imported at runtime only through createLazyResolver (dynamic import), so
   zod stays out of the /cruises route chunk. */

export type CruiseFormData = z.infer<ReturnType<typeof createCruiseSchema>>;

export const cruiseResolver = (
  messages: Parameters<typeof createCruiseSchema>[0],
): Resolver<CruiseFormData> => zodResolver(createCruiseSchema(messages));
