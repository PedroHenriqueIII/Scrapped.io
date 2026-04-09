import { AppDataSource } from '../config/database';
import { Company } from '../models/Company';
import { Person } from '../models/Person';
import { LinkedInScraper, LinkedInCompanyData, LinkedInPersonData } from '../../scrapers/linkedin';
import { cacheService } from './cache.service';

export class EnrichmentService {
  private companyRepository = AppDataSource.getRepository(Company);
  private personRepository = AppDataSource.getRepository(Person);
  private scraper: LinkedInScraper | null = null;

  private getScraper(): LinkedInScraper {
    if (!this.scraper) {
      this.scraper = new LinkedInScraper(process.env.LINKEDIN_COOKIE);
    }
    return this.scraper;
  }

  async enrichCompany(name: string, linkedinUrl?: string, domain?: string): Promise<Company> {
    const cacheKey = `company:${name.toLowerCase()}`;
    const cached = await cacheService.get<Company>(cacheKey, 'enrichment');
    if (cached) {
      console.log('Returning cached company data');
      return cached;
    }

    let company = await this.companyRepository.findOne({ where: { name } });
    
    if (!company) {
      company = this.companyRepository.create({ name, isEnriched: false });
      await this.companyRepository.save(company);
    }

    if (linkedinUrl) {
      try {
        const scraper = this.getScraper();
        await scraper.initialize();
        const linkedinData = await scraper.scrapeCompany(linkedinUrl);
        
        if (linkedinData) {
          company.linkedinUrl = linkedinData.linkedinUrl;
          company.description = linkedinData.description;
          company.industry = linkedinData.industry;
          company.size = linkedinData.size;
          company.location = linkedinData.location;
          company.website = linkedinData.website;
          company.isEnriched = true;
        }
      } catch (error) {
        console.error('Error enriching company from LinkedIn:', error);
      }
    }

    if (domain) {
      company.domain = domain;
    }

    await this.companyRepository.save(company);

    await cacheService.set(cacheKey, company, { ttl: 3600 * 24 });

    return company;
  }

  async enrichPerson(name: string, linkedinUrl?: string, email?: string, currentCompany?: string): Promise<Person> {
    const cacheKey = `person:${name.toLowerCase()}`;
    const cached = await cacheService.get<Person>(cacheKey, 'enrichment');
    if (cached) {
      console.log('Returning cached person data');
      return cached;
    }

    let person = await this.personRepository.findOne({ where: { name } });
    
    if (!person) {
      person = this.personRepository.create({ name, isEnriched: false });
      await this.personRepository.save(person);
    }

    if (linkedinUrl) {
      try {
        const scraper = this.getScraper();
        await scraper.initialize();
        const linkedinData = await scraper.scrapePerson(linkedinUrl);
        
        if (linkedinData) {
          person.linkedinUrl = linkedinData.linkedinUrl;
          person.firstName = linkedinData.firstName;
          person.lastName = linkedinData.lastName;
          person.headline = linkedinData.headline;
          person.bio = linkedinData.description;
          person.jobTitle = linkedinData.jobTitle;
          person.location = linkedinData.location;
          person.isEnriched = true;
        }
      } catch (error) {
        console.error('Error enriching person from LinkedIn:', error);
      }
    }

    if (email) {
      person.email = email;
    }
    if (currentCompany) {
      person.currentCompany = currentCompany;
    }

    await this.personRepository.save(person);

    await cacheService.set(cacheKey, person, { ttl: 3600 * 24 });

    return person;
  }

  async getCompanyById(id: string): Promise<Company | null> {
    return this.companyRepository.findOne({ where: { id } });
  }

  async getPersonById(id: string): Promise<Person | null> {
    return this.personRepository.findOne({ where: { id } });
  }

  async listCompanies(page: number = 1, limit: number = 20): Promise<{ data: Company[], total: number }> {
    const [data, total] = await this.companyRepository.findAndCount({
      skip: (page - 1) * limit,
      take: limit,
      order: { createdAt: 'DESC' }
    });
    return { data, total };
  }

  async listPeople(page: number = 1, limit: number = 20): Promise<{ data: Person[], total: number }> {
    const [data, total] = await this.personRepository.findAndCount({
      skip: (page - 1) * limit,
      take: limit,
      order: { createdAt: 'DESC' }
    });
    return { data, total };
  }

  async close(): Promise<void> {
    if (this.scraper) {
      await this.scraper.close();
      this.scraper = null;
    }
  }
}