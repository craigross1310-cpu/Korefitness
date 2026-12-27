import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/login-form";
import { Logo } from "@/components/site/logo";
import { Photo } from "@/components/ui";
import { isSignedInAdmin } from "@/lib/auth";
import { photos } from "@/lib/photos";

export default async function Login() {
  if (await isSignedInAdmin()) redirect("/admin");
  return (
    <main className="grid min-h-dvh lg:grid-cols-[1fr_1.1fr]">
      <div className="flex flex-col bg-paper">
        <div className="on-dark bg-navy-900 px-6 py-5 sm:px-12"><Link href="/" aria-label="Back to the website"><Logo /></Link></div>
        <div className="mx-auto flex w-full max-w-md grow flex-col justify-center px-6 py-12"><LoginForm /></div>
      </div>
      <div className="relative hidden lg:block"><Photo src={photos.apron} alt="" sizes="55vw" preload /></div>
    </main>
  );
}
