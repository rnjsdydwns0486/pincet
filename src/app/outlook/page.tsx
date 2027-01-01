import { redirect } from "next/navigation";

export default function MarketOutlookRedirectPage() {
  redirect("/weekly?tab=monthly");
}
