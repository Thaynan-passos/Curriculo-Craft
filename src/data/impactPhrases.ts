import { ALL_SECTIONS, ImpactPhrase, ResumeDocument, generateSafeId } from '../types/resume';

export const SAMPLE_AVATAR_URL = '/src/assets/images/avatar_sample_candidate_1796064988197.jpg';

export const PHRASE_CATEGORIES = [
  'Todas',
  'Liderança',
  'Tecnologia',
  'Vendas e Negócios',
  'Produto e Design',
  'Operações',
  'Resultados',
] as const;

export const CURATED_IMPACT_PHRASES: ImpactPhrase[] = [
  {
    id: 'ph_1',
    category: 'Liderança',
    usage: 'bullet',
    text: 'Liderou squad multidisciplinar de [N] profissionais na entrega de roadmap estratégico, elevando a previsibilidade das entregas em [X%].',
  },
  {
    id: 'ph_2',
    category: 'Liderança',
    usage: 'summary',
    text: 'Profissional com sólida experiência na condução de equipes de alta performance, conectando estratégia de negócio à execução ágil com foco em resultados mensuráveis.',
  },
  {
    id: 'ph_3',
    category: 'Liderança',
    usage: 'bullet',
    text: 'Estruturou rituais de acompanhamento trimestral (OKRs) e mentoria técnica, reduzindo o turnover da equipe em [X%] ao longo de 12 meses.',
  },
  {
    id: 'ph_4',
    category: 'Tecnologia',
    usage: 'bullet',
    text: 'Arquitetou e migrou serviços críticos para infraestrutura em nuvem escalável, reduzindo o tempo médio de resposta em [X%] e custos operacionais em [Y%].',
  },
  {
    id: 'ph_5',
    category: 'Tecnologia',
    usage: 'bullet',
    text: 'Implementou pipeline automatizado de testes e entrega contínua (CI/CD), diminuindo incidentes em produção em [X%] e acelerando deploys semanais.',
  },
  {
    id: 'ph_6',
    category: 'Tecnologia',
    usage: 'summary',
    text: 'Engenheiro(a) de software focado(a) em arquitetura escalável, qualidade de código e entrega de produtos digitais resilientes de alto tráfego.',
  },
  {
    id: 'ph_7',
    category: 'Vendas e Negócios',
    usage: 'bullet',
    text: 'Expandiu a carteira de contas estratégicas B2B, superando a meta anual de receita recorrente em [X%] e elevando a retenção líquida para [Y%].',
  },
  {
    id: 'ph_8',
    category: 'Vendas e Negócios',
    usage: 'bullet',
    text: 'Redesenhou o funil comercial consultivo e qualificou o processo de onboarding, encurtando o ciclo médio de fechamento de [N] para [M] dias.',
  },
  {
    id: 'ph_9',
    category: 'Vendas e Negócios',
    usage: 'summary',
    text: 'Especialista em desenvolvimento de negócios e negociação consultiva, com histórico comprovado de crescimento sustentável de receita e fidelização de clientes-chave.',
  },
  {
    id: 'ph_10',
    category: 'Produto e Design',
    usage: 'bullet',
    text: 'Conduziu descoberta contínua com usuários e testes de usabilidade, aumentando a taxa de ativação no onboarding em [X%] em dois trimestres.',
  },
  {
    id: 'ph_11',
    category: 'Produto e Design',
    usage: 'bullet',
    text: 'Consolidou sistema de design compartilhado entre [N] produtos, reduzindo o tempo de prototipação e retrabalho de front-end em [X%].',
  },
  {
    id: 'ph_12',
    category: 'Produto e Design',
    usage: 'summary',
    text: 'Líder de produto orientado(a) a dados e pesquisa qualitativa, transformando dores reais de clientes em soluções digitais escaláveis e rentáveis.',
  },
  {
    id: 'ph_13',
    category: 'Operações',
    usage: 'bullet',
    text: 'Mapeou gargalos operacionais ponta a ponta e automatizou fluxos manuais, gerando economia anual estimada em R$ [Valor] e ganho de [X%] em produtividade.',
  },
  {
    id: 'ph_14',
    category: 'Operações',
    usage: 'bullet',
    text: 'Negociou contratos com fornecedores-chave e implantou indicadores de SLA, elevando o índice de entregas no prazo de [X%] para [Y%].',
  },
  {
    id: 'ph_15',
    category: 'Resultados',
    usage: 'bullet',
    text: 'Elevou o NPS da operação de [X] para [Y] pontos após reestruturar a jornada de atendimento e priorizar causas-raiz de contato.',
  },
  {
    id: 'ph_16',
    category: 'Resultados',
    usage: 'bullet',
    text: 'Entregou projeto estratégico [X semanas] antes do prazo previsto e [Y%] abaixo do orçamento aprovado, atendendo integralmente aos critérios de qualidade.',
  },
];

export const SAMPLE_FREEFORM_PROMPTS = [
  {
    label: 'Produto & Tecnologia',
    targetRole: 'Product Manager Sênior',
    text: `Meu nome é Marina Vasconcelos, moro em São Paulo - SP. Meu email é marina.vasconcelos@exemplo.com, telefone (11) 98420-3109 e linkedin.com/in/marinavasconcelos.
Trabalho há 7 anos com gestão de produtos digitais B2B e fintechs. Hoje sou Product Manager Sênior na Vértice Pagamentos (desde 2023), onde lidero 2 squads de checkout e cobrança recorrente. Aumentamos a taxa de conversão do checkout em 18% e reduzimos churn involuntário em 24% com retentativa inteligente.
Antes fui Product Manager na NuvemLog (2020 a 2023), responsável pelo portal de clientes e integrações via API, saindo de 400 para 1.900 empresas ativas e elevando o NPS de 52 para 74.
Comecei como Analista de Negócios e Produto na ClaroTech (2018 a 2020), mapeando requisitos e dashboards de retenção em SQL e Looker.
Sou formada em Engenharia de Produção pela USP (2014–2018) e fiz pós em Gestão Estratégica de Negócios no Insper (2021).
Tenho domínio de Discovery, OKRs, SQL, Analytics (Amplitude, Mixpanel), Scrum/Kanban, APIs REST e pesquisa com usuários. Falo Português nativo, Inglês fluente e Espanhol intermediário. Certificação PSPO I.`,
  },
  {
    label: 'Desenvolvimento Full-Stack',
    targetRole: 'Engenheiro de Software Pleno',
    text: `Sou Lucas Ferreira Almeida, desenvolvedor full-stack de Belo Horizonte, MG. Email lucas.almeida@exemplo.com, telefone (31) 99104-5520, github.com/lucasalmeida-dev.
Nos últimos 5 anos construí aplicações web com TypeScript, React, Node.js e PostgreSQL. Na Atlas SaaS (2022–atual) desenvolvi o módulo de faturamento e webhooks que processa mais de 120 mil eventos por dia, reduzi o tempo de carregamento do dashboard em 45% e implantei testes automatizados com Vitest e Playwright.
Anteriormente na Pulse Digital (2020–2022) criei sistemas internos e e-commerces headless com Next.js, GraphQL e Docker.
Bacharel em Ciência da Computação pela UFMG (2016–2020). Inglês avançado. Certificação AWS Certified Cloud Practitioner (2024).`,
  },
  {
    label: 'Design & Marketing',
    targetRole: 'Designer de Produto & Marca',
    text: `Camila Nogueira, Curitiba - PR. camila.nogueira@exemplo.com | (41) 98711-2204 | camilanogueira.design.
Designer multidisciplinar com 6 anos de experiência em UX/UI, sistemas de design e direção criativa para produtos digitais.
Na Estúdio Prisma (2022–atual) liderei o redesign completo do aplicativo de assinatura que aumentou a retenção de 30 dias em 22% e criei um Design System no Figma utilizado por 14 pessoas entre designers e devs.
Na Agência Verbo (2019–2022) criei identidades visuais, landing pages de alta conversão e campanhas digitais para clientes de varejo e educação.
Graduada em Design Gráfico pela UFPR (2015–2019). Ferramentas: Figma, Design Systems, Prototipação, Pesquisa com Usuários, Framer, Adobe Creative Suite. Inglês fluente.`,
  },
];

export function createSampleResume(ownerId = 'guest'): ResumeDocument {
  return {
    id: generateSafeId('res'),
    ownerId,
    title: 'Currículo — Product Manager Sênior',
    personal: {
      fullName: 'Marina Vasconcelos',
      role: 'Product Manager Sênior · Fintech & SaaS B2B',
      email: 'marina.vasconcelos@exemplo.com',
      phone: '(11) 98420-3109',
      location: 'São Paulo, SP',
      website: 'marinavasconcelos.com.br',
      linkedin: 'linkedin.com/in/marinavasconcelos',
      photoUrl: SAMPLE_AVATAR_URL,
    },
    summary:
      'Product Manager Sênior com mais de 7 anos de experiência conduzindo produtos digitais B2B e meios de pagamento de alto volume. Especialista em conectar descoberta contínua com clientes a metas de receita, retenção e escala técnica em squads multidisciplinares.',
    experiences: [
      {
        id: generateSafeId('exp'),
        role: 'Product Manager Sênior',
        company: 'Vértice Pagamentos',
        location: 'São Paulo, SP',
        period: 'Jan 2023 — Atual',
        bullets: [
          'Liderou dois squads multidisciplinares na evolução do checkout e motor de cobrança recorrente, elevando a taxa de conversão em 18% em dois trimestres.',
          'Estruturou estratégia de retentativa inteligente de pagamentos que reduziu o churn involuntário em 24% na base enterprise.',
          'Consolidou governança de OKRs trimestrais integrada a Engenharia, Risco e Comercial, acelerando o ciclo de entregas críticas em 30%.',
        ],
      },
      {
        id: generateSafeId('exp'),
        role: 'Product Manager',
        company: 'NuvemLog Tecnologia',
        location: 'São Paulo, SP',
        period: 'Mar 2020 — Dez 2022',
        bullets: [
          'Escalou o portal de autoatendimento e o ecossistema de integrações via API de 400 para 1.900 empresas ativas.',
          'Conduziu entrevistas quinzenais e reestruturação do onboarding, elevando o NPS do produto de 52 para 74 pontos.',
          'Priorizou roadmap de observabilidade logística que diminuiu em 35% os chamados de suporte de nível 1.',
        ],
      },
      {
        id: generateSafeId('exp'),
        role: 'Analista de Produto e Negócios',
        company: 'ClaroTech Soluções',
        location: 'São Paulo, SP',
        period: 'Fev 2018 — Fev 2020',
        bullets: [
          'Desenvolveu painéis executivos de funil e retenção em SQL e Looker para orientar decisões de precificação e engajamento.',
          'Atuou no mapeamento de requisitos e validação de protótipos junto a clientes-chave do segmento financeiro.',
        ],
      },
    ],
    education: [
      {
        id: generateSafeId('edu'),
        degree: 'Pós-graduação em Gestão Estratégica de Negócios',
        institution: 'Insper — Instituto de Ensino e Pesquisa',
        period: '2021 — 2022',
        details: 'Ênfase em Estratégia Digital, Finanças Corporativas e Crescimento B2B.',
      },
      {
        id: generateSafeId('edu'),
        degree: 'Bacharelado em Engenharia de Produção',
        institution: 'Universidade de São Paulo (USP)',
        period: '2014 — 2018',
        details: 'Trabalho de conclusão focado em otimização de processos digitais.',
      },
    ],
    skills: [
      'Product Discovery',
      'Gestão de OKRs',
      'Estratégia B2B & SaaS',
      'SQL & Product Analytics',
      'Amplitude & Mixpanel',
      'Meios de Pagamento',
      'APIs & Integrações',
      'Pesquisa com Usuários',
      'Scrum & Kanban',
      'Gestão de Stakeholders',
    ],
    projects: [
      {
        id: generateSafeId('prj'),
        name: 'Checkout Express 2.0',
        description:
          'Redesenho completo da experiência de pagamento em 1 clique, adotado por mais de 650 lojistas no primeiro trimestre.',
        link: 'marinavasconcelos.com.br/cases/checkout',
      },
    ],
    languages: [
      { id: generateSafeId('lng'), name: 'Português', level: 'Nativo' },
      { id: generateSafeId('lng'), name: 'Inglês', level: 'Fluente (C1)' },
      { id: generateSafeId('lng'), name: 'Espanhol', level: 'Intermediário (B1)' },
    ],
    certifications: [
      {
        id: generateSafeId('crt'),
        name: 'Professional Scrum Product Owner I (PSPO I)',
        issuer: 'Scrum.org',
        year: '2022',
      },
    ],
    style: {
      template: 'modern',
      accentColor: '#1D4ED8',
      fontPairing: 'modern',
      showPhoto: true,
      sectionOrder: [...ALL_SECTIONS],
      hiddenSections: [],
    },
    sourceText: SAMPLE_FREEFORM_PROMPTS[0].text,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
}

export function createBlankResume(ownerId = 'guest'): ResumeDocument {
  return {
    id: generateSafeId('res'),
    ownerId,
    title: 'Novo Currículo',
    personal: {
      fullName: 'Seu Nome Completo',
      role: 'Cargo ou Área de Atuação',
      email: 'voce@exemplo.com',
      phone: '(11) 99999-0000',
      location: 'Cidade, UF',
      website: '',
      linkedin: '',
      photoUrl: '',
    },
    summary:
      'Escreva um resumo objetivo da sua trajetória ou cole seu texto livre na aba Estruturar com IA para preencher tudo automaticamente.',
    experiences: [
      {
        id: generateSafeId('exp'),
        role: 'Cargo Ocupado',
        company: 'Nome da Empresa',
        location: 'Cidade, UF',
        period: '2023 — Atual',
        bullets: [
          'Descreva uma conquista relevante começando com um verbo de ação e, sempre que possível, um resultado mensurável.',
        ],
      },
    ],
    education: [
      {
        id: generateSafeId('edu'),
        degree: 'Curso ou Graduação',
        institution: 'Instituição de Ensino',
        period: '2019 — 2023',
        details: '',
      },
    ],
    skills: ['Comunicação Executiva', 'Gestão de Projetos', 'Resolução de Problemas'],
    projects: [],
    languages: [{ id: generateSafeId('lng'), name: 'Português', level: 'Nativo' }],
    certifications: [],
    style: {
      template: 'modern',
      accentColor: '#1D4ED8',
      fontPairing: 'modern',
      showPhoto: false,
      sectionOrder: [...ALL_SECTIONS],
      hiddenSections: ['projects', 'certifications'],
    },
    sourceText: '',
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
}
