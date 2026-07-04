import Link from "next/link";
import { RegisterForm } from "./register-form";

export default function RegisterPage() {
  return (
    <div className="mx-auto max-w-sm px-4 py-16">
      <h1 className="text-2xl font-bold text-brand-dark mb-6">Créer un compte</h1>
      <RegisterForm />
      <p className="mt-6 text-sm text-gray-600">
        Déjà un compte ?{" "}
        <Link href="/login" className="text-brand font-medium hover:underline">
          Se connecter
        </Link>
      </p>
    </div>
  );
}
