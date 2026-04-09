import { chromium, Browser, Page, BrowserContext } from 'playwright';

export interface LinkedInCompanyData {
  name: string;
  linkedinUrl: string;
  description?: string;
  industry?: string;
  size?: string;
  location?: string;
  website?: string;
  founded?: string;
  headquarters?: string;
  phoneNumbers?: string[];
  emails?: string[];
}

export interface LinkedInPersonData {
  name: string;
  linkedinUrl: string;
  firstName?: string;
  lastName?: string;
  headline?: string;
  description?: string;
  email?: string;
  phone?: string;
  currentCompany?: string;
  jobTitle?: string;
  location?: string;
  skills?: string[];
  connections?: number;
}

export class LinkedInScraper {
  private browser: Browser | null = null;
  private context: BrowserContext | null = null;
  private cookie: string = '';

  constructor(cookie?: string) {
    this.cookie = cookie || process.env.LINKEDIN_COOKIE || '';
  }

  async initialize(): Promise<void> {
    if (this.browser) return;

    this.browser = await chromium.launch({
      headless: true,
      args: [
        '--disable-blink-features=AutomationControlled',
        '--disable-dev-shm-usage',
        '--no-sandbox'
      ]
    });

    this.context = await this.browser.newContext({
      userAgent: this.getRandomUserAgent(),
      viewport: { width: 1920, height: 1080 },
      locale: 'en-US',
    });

    if (this.cookie) {
      await this.setLinkedInCookies();
    }
  }

  private getRandomUserAgent(): string {
    const userAgents = [
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36',
    ];
    return userAgents[Math.floor(Math.random() * userAgents.length)];
  }

  private async setLinkedInCookies(): Promise<void> {
    if (!this.context || !this.cookie) return;

    try {
      const cookies = JSON.parse(this.cookie);
      await this.context.addCookies(cookies);
    } catch (e) {
      console.error('Failed to parse LinkedIn cookie:', e);
    }
  }

  async scrapeCompany(companyLinkedInUrl: string): Promise<LinkedInCompanyData | null> {
    if (!this.context) {
      await this.initialize();
    }

    const page = await this.context!.newPage();
    
    try {
      await page.goto(companyLinkedInUrl, { waitUntil: 'networkidle', timeout: 30000 });
      
      await page.waitForSelector('h1.org-top-card-summary__title', { timeout: 10000 }).catch(() => {});

      const data: LinkedInCompanyData = {
        name: await this.getText(page, 'h1.org-top-card-summary__title') || '',
        linkedinUrl: companyLinkedInUrl,
        description: await this.getText(page, '.org-top-card-summary__tagline') || undefined,
        industry: await this.getText(page, '.org-top-card-summary__industry') || undefined,
        size: await this.getText(page, '.org-top-card-summary__entity-size') || undefined,
        location: await this.getText(page, '.org-top-card-summary__location') || undefined,
      };

      const websiteElement = await page.$('.org-top-card-summary__website');
      if (websiteElement) {
        data.website = await websiteElement.getAttribute('href') || undefined;
      }

      return data;
    } catch (error) {
      console.error('Error scraping company:', error);
      return null;
    } finally {
      await page.close();
    }
  }

  async scrapePerson(personLinkedInUrl: string): Promise<LinkedInPersonData | null> {
    if (!this.context) {
      await this.initialize();
    }

    const page = await this.context!.newPage();
    
    try {
      await page.goto(personLinkedInUrl, { waitUntil: 'networkidle', timeout: 30000 });
      
      await page.waitForSelector('h1', { timeout: 10000 }).catch(() => {});

      const data: LinkedInPersonData = {
        name: await this.getText(page, 'h1') || '',
        linkedinUrl: personLinkedInUrl,
        headline: await this.getText(page, '.text-body-medium') || undefined,
        description: await this.getText(page, '.pv-shared-text-with-see-more') || undefined,
      };

      try {
        const aboutSection = await page.$('#about');
        if (aboutSection) {
          const aboutParent = await aboutSection.$('xpath=../../..');
          if (aboutParent) {
            data.description = await this.getText(aboutParent, '.pv-shared-text-with-see-more') || data.description;
          }
        }
      } catch (e) {
      }

      const jobTitle = await this.getText(page, '.pv-top-card--experience-list-item');
      if (jobTitle) {
        data.jobTitle = jobTitle;
      }

      return data;
    } catch (error) {
      console.error('Error scraping person:', error);
      return null;
    } finally {
      await page.close();
    }
  }

  private async getText(page: Page, selector: string): Promise<string> {
    try {
      const element = await page.$(selector);
      if (element) {
        return await element.textContent() || '';
      }
    } catch (e) {
    }
    return '';
  }

  async close(): Promise<void> {
    if (this.context) {
      await this.context.close();
      this.context = null;
    }
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
    }
  }
}