import Link from 'next/link';
import { Navbar } from '@/components/Navbar';

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-4xl mx-auto px-6 py-16 w-full bg-white my-8 rounded-2xl shadow-sm border border-[#E5E7EB]">
        <h1 className="text-3xl font-bold text-[#111827] mb-8">Politique de Confidentialité</h1>
        
        <div className="prose prose-green max-w-none text-[#4B5563]">
          <p className="mb-6">Dernière mise à jour : {new Date().toLocaleDateString('fr-FR')}</p>

          <h2 className="text-xl font-bold text-[#111827] mt-8 mb-4">1. Collecte des informations</h2>
          <p className="mb-4">
            Nous recueillons des informations lorsque vous vous inscrivez sur notre site et lorsque vous l'utilisez. Les informations recueillies incluent votre nom, votre adresse e-mail, et les données financières que vous saisissez (budgets, dépenses).
          </p>

          <h2 className="text-xl font-bold text-[#111827] mt-8 mb-4">2. Utilisation des informations</h2>
          <p className="mb-4">
            Toutes les informations que nous recueillons auprès de vous peuvent être utilisées pour :
          </p>
          <ul className="list-disc pl-6 mb-4 space-y-2">
            <li>Personnaliser votre expérience et répondre à vos besoins individuels</li>
            <li>Améliorer notre site web et notre application</li>
            <li>Améliorer le service client et vos besoins de prise en charge</li>
            <li>Vous contacter par e-mail</li>
          </ul>

          <h2 className="text-xl font-bold text-[#111827] mt-8 mb-4">3. Confidentialité du commerce en ligne</h2>
          <p className="mb-4">
            Nous sommes les seuls propriétaires des informations recueillies sur ce site. Vos informations personnelles ne seront pas vendues, échangées, transférées, ou données à une autre société pour n'importe quelle raison, sans votre consentement.
          </p>

          <h2 className="text-xl font-bold text-[#111827] mt-8 mb-4">4. Divulgation à des tiers</h2>
          <p className="mb-4">
            Nous ne vendons, n'échangeons et ne transférons pas vos informations personnelles identifiables à des tiers.
          </p>

          <h2 className="text-xl font-bold text-[#111827] mt-8 mb-4">5. Sécurité des informations</h2>
          <p className="mb-4">
            Nous mettons en œuvre une variété de mesures de sécurité pour préserver la sécurité de vos informations personnelles. Vos données sont hébergées sur Supabase, bénéficiant de leurs protocoles de sécurité avancés.
          </p>
        </div>
      </main>
    </div>
  );
}
