import React from 'react';
import { Link, useParams } from 'react-router-dom';

const POLICY_COPY: Record<string, { title: string; paragraphs: string[] }> = {
  trocas: {
    title: 'Política de Troca Grátis & Devoluções',
    paragraphs: [
      'Na Annaju Closet, queremos que você se sinta absolutamente confortável e segura em cada escolha. Por isso, oferecemos a primeira troca totalmente gratuita em até 30 dias corridos após o recebimento.',
      'As peças devem estar sem sinais de uso ou lavagem, com a etiqueta original fixada e o protetor higiênico preservado (em peças íntimas).',
      'Para solicitar, basta acionar nosso atendimento via WhatsApp informando o número do seu pedido — enviamos o código de postagem reversa sem custo em minutos.',
    ],
  },
  envio: {
    title: 'Prazos, Embalagem & Envios',
    paragraphs: [
      'Todos os pedidos confirmados até as 14h em dias úteis são preparados e despachados em até 24 horas úteis com embalagem discreta, delicadamente perfumada e papel de seda personalizado.',
      'Compras acima de R$ 299,90 contam com Frete Grátis automático para todo o Brasil na modalidade Envio Padrão.',
      'Você recebe o código de rastreamento por e-mail assim que o pacote é coletado pela transportadora.',
    ],
  },
  privacidade: {
    title: 'Privacidade, Segurança & LGPD',
    paragraphs: [
      'Respeitamos integralmente a Lei Geral de Proteção de Dados (LGPD). Seus dados cadastrais são utilizados exclusivamente para processar pedidos, entregas e comunicações autorizadas por você.',
      'Nenhuma informação financeira de cartão de crédito é armazenada em nossos servidores — todas as transações trafegam em ambiente criptografado de checkout transparente.',
    ],
  },
};

export const PolicyPage: React.FC = () => {
  const { topic = 'trocas' } = useParams<{ topic: string }>();
  const content = POLICY_COPY[topic] ?? POLICY_COPY.trocas;

  return (
    <main className="mx-auto max-w-3xl px-4 py-14 sm:px-6 animate-fade-in">
      <Link to="/" className="text-xs font-medium text-[#C5A059] hover:underline">
        ← Voltar à loja
      </Link>
      <h1 className="font-editorial mt-4 text-4xl font-medium text-[#2B2B2B]">
        {content.title}
      </h1>
      <div className="mt-4 h-[1px] w-16 bg-[#C5A059]" />
      <div className="mt-6 space-y-4 text-sm leading-relaxed text-[#6E6E6E]">
        {content.paragraphs.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
    </main>
  );
};
