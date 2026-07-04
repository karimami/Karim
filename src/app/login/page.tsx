import Link from "next/link";
import { LoginForm } from "./login-form";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const { callbackUrl } = await searchParams;

  return (
    <div className="mx-auto max-w-sm px-4 py-16">
      <h1 className="text-2xl font-bold text-brand-dark mb-6">Se connecter</h1>
      <LoginForm callbackUrl={callbackUrl ?? "/"} />
      <p className="mt-6 text-sm text-gray-600">
        Pas encore de compte ?{" "}
        <Link href="/register" className="text-brand font-medium hover:underline">
          Créer un compte
        </Link>
      </p>
    </div>
  );
}
