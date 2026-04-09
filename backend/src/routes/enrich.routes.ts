import { Router } from 'express';
import { authMiddleware, AuthRequest } from '../middleware/auth.middleware';
import { EnrichmentService } from '../services/enrichment.service';

const router = Router();
const enrichmentService = new EnrichmentService();

router.post('/company', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { name, domain, linkedinUrl } = req.body;
    
    if (!name) {
      return res.status(400).json({ error: 'Company name is required' });
    }

    const company = await enrichmentService.enrichCompany(name, linkedinUrl, domain);
    
    res.json({
      message: 'Company enriched successfully',
      company: {
        id: company.id,
        name: company.name,
        domain: company.domain,
        linkedinUrl: company.linkedinUrl,
        website: company.website,
        description: company.description,
        industry: company.industry,
        size: company.size,
        location: company.location,
        isEnriched: company.isEnriched,
        createdAt: company.createdAt,
        updatedAt: company.updatedAt
      }
    });
  } catch (error: any) {
    console.error('Enrichment error:', error);
    res.status(500).json({ error: error.message });
  }
});

router.post('/person', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { name, email, linkedinUrl, currentCompany } = req.body;
    
    if (!name) {
      return res.status(400).json({ error: 'Person name is required' });
    }

    const person = await enrichmentService.enrichPerson(name, linkedinUrl, email, currentCompany);
    
    res.json({
      message: 'Person enriched successfully',
      person: {
        id: person.id,
        name: person.name,
        firstName: person.firstName,
        lastName: person.lastName,
        email: person.email,
        phone: person.phone,
        linkedinUrl: person.linkedinUrl,
        currentCompany: person.currentCompany,
        jobTitle: person.jobTitle,
        bio: person.bio,
        skills: person.skills,
        location: person.location,
        isEnriched: person.isEnriched,
        createdAt: person.createdAt,
        updatedAt: person.updatedAt
      }
    });
  } catch (error: any) {
    console.error('Enrichment error:', error);
    res.status(500).json({ error: error.message });
  }
});

router.get('/company/:id', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const company = await enrichmentService.getCompanyById(id);
    
    if (!company) {
      return res.status(404).json({ error: 'Company not found' });
    }
    
    res.json({ company });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/person/:id', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const person = await enrichmentService.getPersonById(id);
    
    if (!person) {
      return res.status(404).json({ error: 'Person not found' });
    }
    
    res.json({ person });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/companies', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    
    const result = await enrichmentService.listCompanies(page, limit);
    
    res.json({
      ...result,
      page,
      limit
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/people', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    
    const result = await enrichmentService.listPeople(page, limit);
    
    res.json({
      ...result,
      page,
      limit
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;