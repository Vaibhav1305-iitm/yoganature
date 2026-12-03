import { redirect } from "next/navigation";

export default function LegacyGuestbookRedirect() {
  redirect("/guestbook");
}
