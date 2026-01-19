import React from 'react';
import { Language } from '../types';

interface PrivacyPolicyProps {
  onBack: () => void;
  lang: Language;
}

const PrivacyPolicy: React.FC<PrivacyPolicyProps> = ({ onBack, lang }) => {
  return (
    <div className="fixed inset-0 z-[200] bg-white overflow-auto animate-in slide-in-from-bottom duration-500">
      <div className="max-w-4xl mx-auto p-6 md:p-12">
        <header className="mb-12 flex items-center justify-between sticky top-0 bg-white/90 backdrop-blur-sm py-4 z-10 border-b border-emerald-50">
          <div>
            <h1 className="text-3xl md:text-4xl font-black text-emerald-950 serif italic">Política de Privacidade</h1>
            <p className="text-emerald-700/40 font-bold uppercase tracking-[0.2em] text-[10px] mt-2">DivineVerse</p>
          </div>
          <button 
            onClick={onBack}
            className="w-12 h-12 rounded-full bg-emerald-50 hover:bg-emerald-100 flex items-center justify-center text-emerald-800 transition-colors"
          >
            <i className="fa-solid fa-xmark text-lg"></i>
          </button>
        </header>

        <article className="prose prose-emerald lg:prose-lg mx-auto text-emerald-900/80">
          <p className="lead font-serif italic text-xl text-emerald-800">
            A sua privacidade é importante para nós. É política do DivineVerse respeitar a sua privacidade em relação a qualquer informação que possamos coletar no site DivineVerse, e outros sites que possuímos e operamos.
          </p>

          <section className="mb-8">
            <h3 className="text-2xl font-bold text-emerald-950 mt-8 mb-4">1. Informações que Coletamos</h3>
            <p>
              Solicitamos informações pessoais apenas quando realmente precisamos delas para lhe fornecer um serviço. Fazemo-lo por meios justos e legais, com o seu conhecimento e consentimento. Também informamos por que estamos coletando e como será usado.
            </p>
            <p>
              Apenas retemos as informações coletadas pelo tempo necessário para fornecer o serviço solicitado. Quando armazenamos dados, protegemos dentro de meios comercialmente aceitáveis ​​para evitar perdas e roubos, bem como acesso, divulgação, cópia, uso ou modificação não autorizados.
            </p>
          </section>

          <section className="mb-8">
            <h3 className="text-2xl font-bold text-emerald-950 mt-8 mb-4">2. Compartilhamento de Dados</h3>
            <p>
              Não compartilhamos informações de identificação pessoal publicamente ou com terceiros, exceto quando exigido por lei.
            </p>
          </section>

          <section className="mb-8">
            <h3 className="text-2xl font-bold text-emerald-950 mt-8 mb-4">3. Links para Sites Externos</h3>
            <p>
              O nosso site pode ter links para sites externos que não são operados por nós. Esteja ciente de que não temos controle sobre o conteúdo e práticas desses sites e não podemos aceitar responsabilidade por suas respectivas políticas de privacidade.
            </p>
          </section>

          <section className="mb-8">
            <h3 className="text-2xl font-bold text-emerald-950 mt-8 mb-4">4. Compromisso do Usuário</h3>
            <p>
              O usuário se compromete a fazer uso adequado dos conteúdos e da informação que o DivineVerse oferece no site e com caráter enunciativo, mas não limitativo:
            </p>
            <ul className="list-disc pl-6 space-y-2 mt-4 marker:text-emerald-500">
              <li>A) Não se envolver em atividades que sejam ilegais ou contrárias à boa fé a à ordem pública;</li>
              <li>B) Não difundir propaganda ou conteúdo de natureza racista, xenofóbica, jogos de sorte ou azar, qualquer tipo de pornografia ilegal, de apologia ao terrorismo ou contra os direitos humanos;</li>
              <li>C) Não causar danos aos sistemas físicos (hardwares) e lógicos (softwares) do DivineVerse, de seus fornecedores ou terceiros, para introduzir ou disseminar vírus informáticos ou quaisquer outros sistemas de hardware ou software que sejam capazes de causar danos anteriormente mencionados.</li>
            </ul>
          </section>

          <section className="mb-12">
            <h3 className="text-2xl font-bold text-emerald-950 mt-8 mb-4">5. Mais Informações</h3>
            <p>
              Esperemos que esteja esclarecido e, como mencionado anteriormente, se houver algo que você não tem certeza se precisa ou não, geralmente é mais seguro deixar os cookies ativados, caso interaja com um dos recursos que você usa em nosso site.
            </p>
            <p className="mt-8 text-sm opacity-70">
              Esta política é efetiva a partir de <strong>Janeiro/2026</strong>.
            </p>
          </section>
        </article>

        <div className="mt-12 text-center border-t border-emerald-50 pt-8">
            <button 
                onClick={onBack}
                className="px-8 py-3 bg-emerald-950 text-white rounded-xl font-black text-xs uppercase tracking-[0.2em] hover:bg-emerald-900 transition-colors shadow-lg"
            >
                Entendi
            </button>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
