import { redirect } from "next/navigation";

// Every feature requires a signed-in user, so the root only forwards to the
// login screen. Once sessions exist, signed-in users should go to the app instead.
export default function HomePage() {
  redirect("/login");
}
