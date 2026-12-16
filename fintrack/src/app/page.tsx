import { redirect } from "next/navigation";

// Root mengarah ke dashboard. Saat auth asli masuk, di sinilah pengecekan sesi
// menentukan arah ke /login atau /dashboard.
export default function Home() {
  redirect("/dashboard");
}
