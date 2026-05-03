import { PrismaClient, PropertyType, Purpose } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

// Imagens reais do Unsplash agrupadas por tipo de imóvel.
// URLs estáveis em CDN — usar `auto=format` deixa o Unsplash escolher o melhor formato (webp, avif).
const u = (id: string, w = 1200) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

const photos: Record<PropertyType, string[]> = {
  APARTMENT: [
    u("1522708323590-43dceb7ce47a"), // prédio residencial moderno
    u("1493809842364-78817add7ffb"), // sala apartamento
    u("1502672023488-70e25813eb80"), // cozinha apartamento
    u("1545324418-cc1a3fa10c00"), // quarto
    u("1560448204-e02f11c3d0e2"), // sala moderna
    u("1486304873000-235643847519"), // edifício
    u("1567496898669-ee935f5f647a"), // varanda
    u("1494526585095-c41746248156"), // sala estar
  ],
  HOUSE: [
    u("1564013799919-ab600027ffc6"), // casa moderna
    u("1568605114967-8130f3a36994"), // casa suburbana
    u("1518780664697-55e3ad937233"), // casa exterior
    u("1583608205776-bfd35f0d9f83"), // casa moderna 2
    u("1572120360610-d971b9d7767c"), // casa frente
    u("1512917774080-9991f1c4c750"), // casa luxuosa
    u("1600585154340-be6161a56a0c"), // sala estar casa
    u("1480074568708-e7b720bb3f09"), // casa térrea
  ],
  LAND: [
    u("1500382017468-9049fed747ef"), // campo aberto
    u("1464822759023-fed622ff2c3b"), // terreno com vista
    u("1495107334309-fcf20504a5ab"), // campo verde
    u("1518837695005-2083093ee35b"), // lote para venda
    u("1444858345498-d59ce0d3631e"), // terreno rural
    u("1437608275375-3b86d0a59c25"), // área verde
  ],
  PENTHOUSE: [
    u("1600596542815-ffad4c1539a9"), // cobertura luxo
    u("1600607687939-ce8a6c25118c"), // vista cobertura
    u("1600210492486-724fe5c67fb0"), // cobertura moderna
    u("1565182999561-18d7dc61c393"), // rooftop
    u("1502672260266-1c1ef2d93688"), // sala cobertura
    u("1567767292278-a4f21aa2d36e"), // varanda cobertura
  ],
  COMMERCIAL: [
    u("1497366216548-37526070297c"), // escritório moderno
    u("1497366754035-f200968a6e72"), // sala comercial
    u("1497366811353-6870744d04b2"), // open space
    u("1556761175-5973dc0f32e7"), // sala reuniões
    u("1497215842964-222b430dc094"), // recepção
    u("1604328698692-f76ea9498e76"), // loja
  ],
  RURAL: [
    u("1500076656116-558758c991c1"), // casa rural
    u("1499529112087-3cb3b73cec95"), // sítio
    u("1551776235-dde6d482980b"), // fazenda
    u("1444858345498-d59ce0d3631e"), // celeiro
    u("1530541930197-ff16ac917b0e"), // chácara
    u("1500382017468-9049fed747ef"), // pasto
  ],
};

function pickPhotos(type: PropertyType, count: number, offset: number): string[] {
  const pool = photos[type];
  return Array.from({ length: count }, (_, i) => pool[(offset + i) % pool.length]);
}

const neighborhoods = [
  "Centro",
  "Praia do Forte",
  "Passagem",
  "Braga",
  "Ogiva",
  "Algodoal",
  "Peró",
  "São Bento",
  "Parque Burle",
  "Vila do Sol",
];

const features = [
  "Piscina",
  "Churrasqueira",
  "Academia",
  "Portaria 24h",
  "Elevador",
  "Salão de festas",
  "Vista para o mar",
  "Varanda gourmet",
  "Brinquedoteca",
  "Pet place",
];

function pick<T>(arr: T[], n: number): T[] {
  const shuffled = [...arr].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, n);
}

async function main() {
  console.log("Seeding database...");

  // Reset
  await prisma.favorite.deleteMany();
  await prisma.visit.deleteMany();
  await prisma.lead.deleteMany();
  await prisma.propertyImage.deleteMany();
  await prisma.propertyFeature.deleteMany();
  await prisma.property.deleteMany();
  await prisma.agent.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.newsletter.deleteMany();
  await prisma.user.deleteMany();

  // Admin
  const adminPwd = await bcrypt.hash("Admin@123", 10);
  const admin = await prisma.user.create({
    data: {
      name: "Administrador ImóvelPrime",
      email: "admin@imovelprime.com.br",
      password: adminPwd,
      role: "ADMIN",
      phone: "(00) 00000-0000",
    },
  });

  // Cliente exemplo
  const clientPwd = await bcrypt.hash("Cliente@123", 10);
  await prisma.user.create({
    data: {
      name: "Cliente Demo",
      email: "cliente@imovelprime.com.br",
      password: clientPwd,
      role: "CLIENT",
      phone: "(00) 00000-0001",
    },
  });

  // 5 corretores
  const agentNames = [
    { name: "Mariana Souza", specialty: "Imóveis de Alto Padrão" },
    { name: "Carlos Almeida", specialty: "Aluguel por Temporada" },
    { name: "Patrícia Lima", specialty: "Imóveis Residenciais" },
    { name: "Rafael Pereira", specialty: "Imóveis Comerciais" },
    { name: "Juliana Castro", specialty: "Terrenos e Investimentos" },
  ];

  const agents = [];
  for (let i = 0; i < agentNames.length; i++) {
    const a = agentNames[i];
    const u = await prisma.user.create({
      data: {
        name: a.name,
        email: `corretor${i + 1}@imovelprime.com.br`,
        password: await bcrypt.hash("Corretor@123", 10),
        role: "AGENT",
        phone: `(00) 00000-${String(1000 + i).padStart(4, "0")}`,
        avatar: `https://i.pravatar.cc/200?img=${i + 5}`,
      },
    });
    const agent = await prisma.agent.create({
      data: {
        userId: u.id,
        bio: `${a.name} é especialista em ${a.specialty.toLowerCase()} com mais de 10 anos de experiência em Cabo Frio e região.`,
        specialty: a.specialty,
        photo: u.avatar,
        active: true,
      },
    });
    agents.push(agent);
  }

  // 20 imóveis
  const types: PropertyType[] = [
    "APARTMENT",
    "HOUSE",
    "LAND",
    "PENTHOUSE",
    "COMMERCIAL",
    "APARTMENT",
    "HOUSE",
    "APARTMENT",
    "HOUSE",
    "PENTHOUSE",
  ];

  for (let i = 1; i <= 20; i++) {
    const type = types[i % types.length];
    const purpose: Purpose = i % 3 === 0 ? "RENT" : "SALE";
    const bedrooms = type === "LAND" ? 0 : type === "COMMERCIAL" ? 0 : 1 + (i % 4);
    const bathrooms = type === "LAND" ? 0 : 1 + (i % 3);
    const area = type === "LAND" ? 300 + i * 50 : 60 + i * 8;
    const basePrice =
      purpose === "RENT"
        ? 1500 + i * 200
        : type === "LAND"
        ? 200000 + i * 30000
        : type === "PENTHOUSE"
        ? 900000 + i * 50000
        : 350000 + i * 40000;

    const neighborhood = neighborhoods[i % neighborhoods.length];
    const titlePrefix =
      type === "APARTMENT"
        ? "Apartamento"
        : type === "HOUSE"
        ? "Casa"
        : type === "LAND"
        ? "Terreno"
        : type === "PENTHOUSE"
        ? "Cobertura"
        : type === "COMMERCIAL"
        ? "Sala Comercial"
        : "Imóvel Rural";

    const featList = pick(features, 4);

    await prisma.property.create({
      data: {
        title: `${titlePrefix} em ${neighborhood} - ${bedrooms || "—"} dorm.`,
        description: `Excelente ${titlePrefix.toLowerCase()} no bairro ${neighborhood}, em Cabo Frio. Localização privilegiada, próximo a praias, comércios e serviços. Acabamento de alto padrão e ambientes muito bem distribuídos. ${
          purpose === "RENT" ? "Disponível para aluguel imediato." : "Pronto para morar."
        }`,
        type,
        purpose,
        price: basePrice,
        area,
        usableArea: type === "LAND" ? null : area * 0.85,
        bedrooms,
        suites: bedrooms > 2 ? 1 : 0,
        bathrooms,
        parking: type === "LAND" ? 0 : 1 + (i % 2),
        floor: type === "APARTMENT" || type === "PENTHOUSE" ? 1 + (i % 12) : null,
        furnished: i % 4 === 0,
        petsAllowed: i % 3 === 0,
        address: `Rua das Palmeiras, ${100 + i}`,
        city: "Cabo Frio",
        neighborhood,
        zipcode: "28905-000",
        latitude: -22.879 + (Math.random() - 0.5) * 0.05,
        longitude: -42.0184 + (Math.random() - 0.5) * 0.05,
        condominiumFee: type === "APARTMENT" || type === "PENTHOUSE" ? 400 + i * 20 : null,
        iptu: 80 + i * 10,
        status: "ACTIVE",
        featured: i <= 6,
        creatorId: admin.id,
        features: { create: featList.map((f) => ({ feature: f })) },
        images: {
          create: pickPhotos(type, 4, i).map((url, idx) => ({ url, order: idx })),
        },
      },
    });
  }

  const props = await prisma.property.findMany({ select: { id: true } });

  // 10 leads
  const leadNames = [
    "Ana Carolina",
    "Bruno Mendes",
    "Camila Rocha",
    "Diego Santos",
    "Eduarda Vieira",
    "Felipe Costa",
    "Gabriela Lopes",
    "Henrique Dias",
    "Isabela Martins",
    "João Vitor",
  ];
  for (let i = 0; i < leadNames.length; i++) {
    await prisma.lead.create({
      data: {
        name: leadNames[i],
        email: `lead${i + 1}@example.com`,
        phone: `(00) 00000-${String(2000 + i).padStart(4, "0")}`,
        propertyId: props[i % props.length].id,
        message: `Olá, tenho interesse em mais informações sobre este imóvel.`,
        status: i % 4 === 0 ? "CONTACTED" : i % 4 === 1 ? "NEW" : i % 4 === 2 ? "CONVERTED" : "LOST",
      },
    });
  }

  // 5 blog posts
  const posts = [
    {
      title: "Guia completo para comprar seu primeiro imóvel em Cabo Frio",
      slug: "guia-comprar-primeiro-imovel-cabo-frio",
      category: "compra",
      excerpt: "Tudo que você precisa saber antes de fechar negócio.",
      image: u("1560518883-ce09059eeffa"), // chave em porta
    },
    {
      title: "Aluguel por temporada: vale a pena investir?",
      slug: "aluguel-por-temporada-vale-a-pena",
      category: "investimento",
      excerpt: "Análise de retorno e cuidados essenciais.",
      image: u("1560448204-e02f11c3d0e2"), // sala moderna
    },
    {
      title: "Como decorar um apartamento pequeno na praia",
      slug: "como-decorar-apartamento-pequeno-praia",
      category: "decoracao",
      excerpt: "Dicas práticas para aproveitar cada metro quadrado.",
      image: u("1493809842364-78817add7ffb"), // sala apto
    },
    {
      title: "Mercado imobiliário em 2026: tendências",
      slug: "mercado-imobiliario-2026-tendencias",
      category: "mercado imobiliário",
      excerpt: "Para onde vai o mercado e como se posicionar.",
      image: u("1486406146926-c627a92ad1ab"), // gráficos/cidade
    },
    {
      title: "Aluguel residencial: direitos e deveres do inquilino",
      slug: "aluguel-residencial-direitos-deveres",
      category: "aluguel",
      excerpt: "Entenda o contrato e evite dor de cabeça.",
      image: u("1554995207-c18c203602cb"), // contrato
    },
  ];
  for (const p of posts) {
    await prisma.blogPost.create({
      data: {
        ...p,
        content: `<p>${p.excerpt}</p><p>Este é um conteúdo de exemplo para o artigo "${p.title}". Em produção, você substituirá por texto real, imagens, listas, citações etc. O sistema suporta HTML completo, então é fácil produzir conteúdo rico para SEO e engajamento.</p><h2>Por que isso importa</h2><p>O mercado imobiliário muda rápido — manter-se informado faz a diferença na hora de comprar, vender ou alugar.</p>`,
        published: true,
        authorId: admin.id,
      },
    });
  }

  console.log("Seed concluído.");
  console.log("Admin: admin@imovelprime.com.br / Admin@123");
  console.log("Cliente: cliente@imovelprime.com.br / Cliente@123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
