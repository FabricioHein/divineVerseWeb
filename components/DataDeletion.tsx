import React from 'react';
import { Language } from '../types';

interface DataDeletionProps {
    onBack: () => void;
    lang: Language;
}

const DataDeletion: React.FC<DataDeletionProps> = ({ onBack, lang }) => {
    return (
        <div className="fixed inset-0 z-[200] bg-white overflow-auto animate-in slide-in-from-bottom duration-500">
            <div className="max-w-4xl mx-auto p-6 md:p-12">
                <header className="mb-12 flex items-center justify-between sticky top-0 bg-white/90 backdrop-blur-sm py-4 z-10 border-b border-emerald-50">
                    <div>
                        <h1 className="text-3xl md:text-4xl font-black text-emerald-950 serif italic">Exclusão de Dados</h1>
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
                        Você tem o direito de solicitar a exclusão completa de sua conta e de todos os dados pessoais associados ao DivineVerse.
                    </p>

                    <section className="mb-8">
                        <h3 className="text-2xl font-bold text-emerald-950 mt-8 mb-4">Como solicitar a exclusão</h3>
                        <p>
                            Para solicitar a exclusão de seus dados, você pode utilizar uma das seguintes opções:
                        </p>
                        <ul className="list-disc pl-6 space-y-4 mt-4 marker:text-emerald-500">
                            <li>
                                <strong>Opção 1 (Via E-mail):</strong> Envie um e-mail para <a href="mailto:suporte@divineverse.app" className="text-emerald-600 font-bold hover:underline">suporte@divineverse.app</a> com o assunto "Exclusão de Dados". Por favor, envie o e-mail a partir do endereço cadastrado em sua conta para facilitar a identificação.
                            </li>
                            <li>
                                <strong>Opção 2 (No Aplicativo):</strong> Se você já estiver logado, pode acessar a área de <strong>Configurações</strong> e selecionar a opção "Excluir Conta" (se disponível) ou utilizar este formulário de solicitação.
                            </li>
                        </ul>
                    </section>

                    <section className="mb-8">
                        <h3 className="text-2xl font-bold text-emerald-950 mt-8 mb-4">O que acontece após a solicitação?</h3>
                        <p>
                            Após recebermos sua solicitação:
                        </p>
                        <ul className="list-disc pl-6 space-y-2 mt-4 marker:text-emerald-500">
                            <li>Seus dados pessoais, incluindo histórico de leitura, orações e preferências, serão permanentemente removidos de nossos servidores.</li>
                            <li>A ação é irreversível. Uma vez excluída, sua conta não poderá ser recuperada.</li>
                            <li>O processo de exclusão pode levar até 30 dias para ser concluído em todos os nossos sistemas de backup.</li>
                        </ul>
                    </section>

                    <section className="mb-8">
                        <h3 className="text-2xl font-bold text-emerald-950 mt-8 mb-4">Dados retidos</h3>
                        <p>
                            Podemos reter certas informações anonimizadas para fins analíticos ou quando exigido por lei, conforme detalhado em nossa Política de Privacidade.
                        </p>
                    </section>
                </article>

                <div className="mt-12 text-center border-t border-emerald-50 pt-8">
                    <button
                        onClick={onBack}
                        className="px-8 py-3 bg-emerald-950 text-white rounded-xl font-black text-xs uppercase tracking-[0.2em] hover:bg-emerald-900 transition-colors shadow-lg"
                    >
                        Voltar
                    </button>
                </div>
            </div>
        </div>
    );
};

export default DataDeletion;
