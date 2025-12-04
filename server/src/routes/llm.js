// LLM Routes - AI-powered recommendations using Groq
import { Router } from 'express';
import { generateRecommendations } from '../services/groq.js';

const router = Router();

// POST /api/llm/recommend
router.post('/recommend', async (req, res) => {
  try {
    const { user_profile, environment } = req.body;
    
    if (!environment) {
      return res.status(400).json({ 
        error: 'Missing required field: environment' 
      });
    }
    
    // Default user profile if not provided
    const profile = user_profile || {
      allergies: [],
      healthConditions: [],
      commuteStyle: 'walking',
      lifestyleGoals: ['health']
    };
    
    console.log('Generating AI recommendations...');
    
    const recommendations = await generateRecommendations(profile, environment);
    
    res.json(recommendations);
    
  } catch (error) {
    console.error('LLM route error:', error);
    res.status(500).json({ 
      error: 'Failed to generate recommendations',
      message: error.message 
    });
  }
});

// GET /api/llm/health - Quick health check
router.get('/health', async (req, res) => {
  res.json({ 
    status: 'ok', 
    model: 'llama-3.3-70b-versatile',
    provider: 'Groq'
  });
});

export default router;
