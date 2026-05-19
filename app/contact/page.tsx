import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Mail, Phone, MapPin } from 'lucide-react';
import Image from 'next/image';
import { Navbar } from '@/components/Navbar';

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto px-6 py-16 w-full">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold text-[#111827] mb-4">Contactez-nous</h1>
          <p className="text-xl text-[#6B7280] max-w-2xl mx-auto">
            Nous sommes là pour vous aider. N'hésitez pas à nous contacter pour toute question.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 bg-white rounded-3xl shadow-sm border border-[#E5E7EB] overflow-hidden">
          {/* Section Image */}
          {/* Section Image & Bio */}
          <div className="relative h-64 lg:h-auto bg-gray-200">
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent z-10"></div>
            <img 
              src="/valere.jpg" 
              alt="KAKPO VALERE" 
              className="absolute inset-0 w-full h-full object-cover object-top"
            />
            <div className="absolute inset-0 z-20 flex flex-col justify-end p-10 text-white">
              <h2 className="text-3xl font-bold mb-1">KAKPO VALERE</h2>
              <p className="text-[#16A34A] text-lg font-bold mb-4">Développeur & Fondateur</p>
              <p className="text-gray-200 text-md leading-relaxed italic">
                "Je suis le développeur de FlowBudget. Mon objectif est de simplifier votre gestion financière. N'hésitez pas à me contacter si vous avez la moindre question ou suggestion pour améliorer la plateforme !"
              </p>
            </div>
          </div>

          {/* Section Informations */}
          <div className="p-10 lg:p-16 flex flex-col justify-center">
            <h3 className="text-2xl font-bold text-[#111827] mb-8">Nos coordonnées</h3>
            
            <div className="space-y-8">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                  <Phone className="w-6 h-6 text-[#16A34A]" />
                </div>
                <div>
                  <p className="text-sm font-medium text-[#6B7280] mb-1">WhatsApp</p>
                  <p className="text-lg font-bold text-[#111827]">
                    <a href="https://wa.me/2250190206120" target="_blank" rel="noopener noreferrer" className="hover:text-[#16A34A] transition-colors">
                      +225 01 90 20 61 20
                    </a>
                  </p>
                  <p className="text-sm text-[#6B7280]">Réponse rapide via WhatsApp</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                  <Mail className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-[#6B7280] mb-1">Email</p>
                  <p className="text-lg font-bold text-[#111827]">
                    <a href="mailto:aurelvalere@gmail.com" className="hover:text-blue-600 transition-colors">
                      aurelvalere@gmail.com
                    </a>
                  </p>
                  <p className="text-sm text-[#6B7280]">Pour toute demande formelle</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-[#6B7280] mb-1">Bureau</p>
                  <p className="text-lg font-bold text-[#111827]">Cotonou</p>
                </div>
              </div>
            </div>
            
            <div className="mt-12">
              <a href="https://wa.me/2250190206120" target="_blank" rel="noopener noreferrer">
                <Button className="w-full bg-[#16A34A] hover:bg-[#15803d] text-white py-6 text-lg rounded-xl shadow-lg shadow-green-500/30">
                  Discuter sur WhatsApp
                </Button>
              </a>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
