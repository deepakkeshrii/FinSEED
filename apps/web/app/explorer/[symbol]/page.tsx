import { InstrumentDetailClient } from "./InstrumentDetailClient";

// This page's data (instrument detail, price history, simulated price) can only be resolved at
// request time from the API — there is nothing to prerender, so it's explicitly a blocking
// (non-prerendered) route rather than one Next.js tries and fails to statically shell.
export const instant = false;

export default async function InstrumentDetailPage(props: PageProps<"/explorer/[symbol]">) {
  const { symbol } = await props.params;
  return <InstrumentDetailClient symbol={symbol} />;
}
