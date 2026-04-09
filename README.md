# SCRAPPED.IO

## Visão Geral

Scrapped.io é uma ferramenta de scraping empresarial desenvolvida para coletar dados de empresas e decisores, incluindo:
- Informações de LinkedIn (pessoas e empresas)
- Dados públicos de CNPJ
- Emails e telefones empresariais
- Informações de localização

## Status da Implementação

### Fase 1: Fundação ✅ CONCLUÍDA

- [x] Estrutura de diretórios criada
- [x] Dependências Node.js instaladas
- [x] Configuração de ambiente (.env, config.yaml)
- [x] Banco de dados TypeORM configurado
- [x] Modelos: User, Company, Person
- [x] API de autenticação (login, register, JWT)
- [x] Cache Redis básico
- [x] Frontend Next.js básico

### Fase 2: Scraping LinkedIn ✅ CONCLUÍDA

- [x] Módulo de scraping LinkedIn com Playwright
- [x] Playwright configurado com anti-detecção
- [x] Sistema de rotação de User Agents
- [x] Serviço de enriquecimento de empresas
- [x] Serviço de enriquecimento de pessoas
- [x] Cache de resultados (24h)
- [x] Endpoints atualizados para usar EnrichmentService

**Pendentes:**
- Instalação de dependências Python (Python não instalado no sistema)

## Tecnologias

### Backend
- **TypeScript** - API e rotas
- **Node.js** - Runtime
- **TypeORM** - ORM
- **Express** - Web framework
- **Redis** - Cache
- **PostgreSQL** - Banco de dados
- **Playwright** - Automação de browser

### Frontend
- **Next.js 14** - Framework React
- **Tailwind.css** - Estilização

## Endpoints

- `POST /api/auth/register` - Registro de usuário
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Dados do usuário atual
- `POST /api/enrich/company` - Enriquecer empresa
- `POST /api/enrich/person` - Enriquecer pessoa
- `GET /api/enrich/company/:id` - Obter empresa por ID
- `GET /api/enrich/person/:id` - Obter pessoa por ID
- `GET /api/enrich/companies` - Listar empresas (paginado)
- `GET /api/enrich/people` - Listar pessoas (paginado)
- `GET /api/health` - Health check

## Roadmap de Implementação

### Fase 1: Fundação ✅
- Configuração do projeto
- Setup banco de dados
- API básica de autenticação
- Cache Redis básico

### Fase 2: Scraping LinkedIn ✅
- [x] Módulo de scraping LinkedIn com Playwright
- [x] Playwright com stealth e rotação de User Agents
- [x] Sistema de enriquecimento de empresas
- [x] Sistema de enriquecimento de pessoas

### Fase 3: Web Scraping (Pendente)
- Integração crawl4ai
- Scrapy como fallback
- Enriquecimento de pessoas

### Fase 4: Fila de Processamento (Pendente)
- Celery workers
- Tasks assíncronas
- Monitoramento

### Fase 5: Frontend (Pendente)
- Next.js app completo
- Interface de usuário
- Dashboard

## Estrutura do Projeto

```
├── backend/
│   ├── src/
│   │   ├── api/          # Rotas
│   │   ├── models/       # Entidades TypeORM
│   │   ├── services/     # Lógica de negócio
│   │   ├── middleware/  # Middleware Express
│   │   └── config/      # Configurações
│   └── tests/
├── frontend/
│   ├── src/
│   │   ├── app/          # Next.js App Router
│   │   ├── components/   # Componentes React
│   │   └── lib/         # Utilitários
│   └── public/
├── scrapers/             # Módulos de scraping
├── workers/              # Tasks Celery
├── config/               # Arquivos de configuração
└── docs/                 # Documentação
```

## Configuração

### Variáveis de Ambiente

```
# Backend (.env)
DATABASE_URL=postgresql://user:password@localhost:5432/scrapped_io
REDIS_URL=redis://localhost:6379
JWT_SECRET=sua_chave_super_secreta
LINKEDIN_COOKIE=seu_cookie_linkedin

# Frontend (.env.local)
NEXT_PUBLIC_API_URL=http://localhost:3000
```

## Referências

- Repositórios: `.kilo/plans/REPOSITORIES.md`
- Plano detalhado: `.kilo/plans/IMPLEMENTATION_PLAN(Example).md`