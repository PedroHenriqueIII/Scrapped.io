# SCRAPPED.IO – FERRAMENTA DE **SCRAPPING EMPRESARIAL**

## CONTEXTO
- Scrapped.io é uma ferramenta que será utilizada para Scrapping de dados empresariais, como exemplo: Decisores de uma empresa, telefones desses decisores, dados publicos da empresa, dados de cnpj, email empresarial, contato da empresa, localização e etc.
- Esse Scrapping será feito por canais especificos: 
	- Linkedin
	- WebScrapping
- Na interface, o usuario irá colocar o nome de uma empresa ou de uma pessoa, e com base nisso, Scrapped.io deve buscar informações sobre aquela pessoa e aquela empresa, dados como: Linkedin da pessoa e da empresa, emails, telefones, bio do linkedin, skilss, area de atuação e etc.

### FEATURES
* **Enriquecimento de empresas** Via Linkedin e WebScrapping
* **Enriquecimento de pessoas** Via Linkedin e WebScrapping
* **REST API** Para integrar com outros sistemas

## TECH STACK

### Backend 
- **TypeScript** - gerir API e Rotas
- **Linkedin_scraper** - lib em Python para raspar dados do Linkedin
- **Scrapy** - Web Crawling & Python Framework para Scrapping
- **Playwright** - Automação de Browser
- **Playwirght_stealth** - plugin do Playwright para evitar banimentos no Linkedin
- **Sqlalchemy** - ORM
- **Celery** - Gerir fila de execuções
- **Redis** - Cache e sessões**

### Frontend
- **Next.JS** - Framework de React
- **Tawilwind.css** - Estilização

## Configuração
```
DATABASE_URL=postgresql://user:password@localhost:5432/growthee
REDIS_URL=redis://localhost:6379
JWT_SECRET=sua_chave_super_secreta
LINKEDIN_COOKIE=seu_cookie_linkedin
```

## Endpoints
- ``POST /auth/login`` - Login
- ``POST /auth/register`` - Registro
- ``POST /enrich/company`` - Enriquecer empresa
- ``POST /enrich/person`` - Enriquecer pessoa
- ``GET /docs`` - Documentação Swagger