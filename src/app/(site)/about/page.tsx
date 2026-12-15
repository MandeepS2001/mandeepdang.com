import { redirect } from "next/navigation";

// The story now lives on the home page as the scroll-driven journey.
export default function AboutPage() {
  redirect("/#story");
}
