import Link from "next/link";
import Image from "next/image";

export default function HomePage() {
  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-r from-grenat-800 to-grenat-950 text-white">
        <div className="max-w-7xl mx-auto px-4 py-24 text-center">
          <Image
            src="/logo_cdg.png"
            alt="Cité de Gloire"
            width={100}
            height={100}
            className="rounded-2xl mx-auto mb-6 shadow-2xl"
            priority
          />
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            Cité de Gloire
          </h1>
          <p className="text-xl md:text-2xl text-grenat-200 mb-4 max-w-3xl mx-auto">
            Plateforme de formation biblique
          </p>
          <p className="text-lg text-grenat-300 mb-8 max-w-2xl mx-auto">
            Approfondissez votre connaissance de la Parole de Dieu à votre rythme.
            Suivez des enseignements, passez des évaluations et recevez vos certificats.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/courses"
              className="bg-white text-grenat-800 px-8 py-3 rounded-lg font-semibold hover:bg-grenat-50 transition"
            >
              Explorer les formations
            </Link>
            <Link
              href="/register"
              className="border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white/10 transition"
            >
              Créer un compte
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4">Enseignements</h2>
          <p className="text-gray-500 text-center mb-12 max-w-2xl mx-auto">
            Un parcours structuré pour grandir dans la foi et la connaissance de Dieu.
          </p>
          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard
              title="Formations bibliques"
              description="Des enseignements structurés pour étudier la Bible, des fondements aux sujets avancés."
              icon="📖"
            />
            <FeatureCard
              title="Suivi de progression"
              description="Visualisez votre avancement dans chaque formation et reprenez où vous en étiez."
              icon="📊"
            />
            <FeatureCard
              title="Certificats"
              description="Recevez un certificat PDF à la fin de chaque formation réussie, comme témoignage de votre engagement."
              icon="🎓"
            />
          </div>
        </div>
      </section>

      {/* Citation */}
      <section className="bg-grenat-50 py-16">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <p className="text-xl italic text-grenat-800 mb-4">
            « Étudie à te montrer approuvé devant Dieu, un ouvrier qui n&apos;a pas à rougir,
            qui administre droitemement la parole de la vérité. »
          </p>
          <p className="text-grenat-600 font-medium">— 2 Timothée 2:15</p>
        </div>
      </section>
    </div>
  );
}

function FeatureCard({
  title,
  description,
  icon,
}: {
  title: string;
  description: string;
  icon: string;
}) {
  return (
    <div className="bg-white p-8 rounded-xl shadow-sm border text-center hover:shadow-md transition">
      <div className="text-4xl mb-4">{icon}</div>
      <h3 className="text-xl font-semibold mb-2">{title}</h3>
      <p className="text-gray-600">{description}</p>
    </div>
  );
}
