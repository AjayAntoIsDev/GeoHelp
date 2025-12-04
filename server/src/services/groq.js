// Groq LLM Service for AI recommendations
import Groq from 'groq-sdk';

// Lazy initialization to ensure env vars are loaded
let client = null;

function getClient() {
  if (!client) {
    client = new Groq({
      apiKey: process.env.GROQ
    });
  }
  return client;
}

export async function generateRecommendations(userProfile, environmentData) {
  const systemPrompt = `You are GeoHelp, an AI environmental health advisor. Your role is to provide personalized, actionable recommendations based on real-time environmental data and user health profiles.

Guidelines:
- Be concise but informative
- Prioritize health and safety
- Provide specific, actionable advice
- Consider the user's personal circumstances (allergies, health conditions, commute style)
- Be encouraging about eco-friendly choices
- Use simple language

You must respond ONLY with valid JSON in the exact format specified.`;

  const userPrompt = `Based on the following environmental data and user profile, provide personalized recommendations.

USER PROFILE:
${JSON.stringify(userProfile, null, 2)}

ENVIRONMENTAL DATA:
${JSON.stringify(environmentData, null, 2)}

Respond with a JSON object containing these exact fields:
{
  "health_recommendations": [
    {
      "title": "short title",
      "description": "detailed recommendation",
      "priority": "high|medium|low",
      "icon": "emoji representing the recommendation"
    }
  ],
  "environment_actions": [
    {
      "title": "short title",
      "description": "eco-friendly action to take",
      "impact": "high|medium|low",
      "icon": "emoji representing the action"
    }
  ],
  "daily_checklist": [
    {
      "id": "unique_id",
      "task": "specific task to complete",
      "category": "health|eco|safety",
      "completed": false
    }
  ],
  "risk_levels": {
    "air_quality": {
      "level": "low|moderate|high|severe",
      "message": "brief explanation"
    },
    "pollen": {
      "level": "low|moderate|high|severe",
      "message": "brief explanation"
    },
    "uv": {
      "level": "low|moderate|high|severe",
      "message": "brief explanation"
    },
    "outdoor_activity": {
      "level": "low|moderate|high|severe",
      "message": "brief explanation"
    }
  },
  "summary": "A 1-2 sentence overview of today's conditions and main recommendation"
}

Provide 3-5 items for health_recommendations, 3-5 for environment_actions, and 5-7 for daily_checklist.`;

  try {
    const completion = await getClient().chat.completions.create({
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      model: 'llama-3.3-70b-versatile',
      temperature: 0.7,
      max_tokens: 2000,
      response_format: { type: 'json_object' }
    });

    const content = completion.choices[0]?.message?.content;
    
    if (!content) {
      throw new Error('No content in LLM response');
    }

    const recommendations = JSON.parse(content);
    
    // Validate and add IDs to checklist items if missing
    if (recommendations.daily_checklist) {
      recommendations.daily_checklist = recommendations.daily_checklist.map((item, index) => ({
        ...item,
        id: item.id || `task_${Date.now()}_${index}`,
        completed: false
      }));
    }

    return recommendations;
  } catch (error) {
    console.error('Groq LLM error:', error.message);
    return getDefaultRecommendations(environmentData);
  }
}

// Fallback recommendations if LLM fails
function getDefaultRecommendations(environmentData) {
  const airQuality = environmentData?.air?.aqi || 50;
  const isAirPoor = airQuality > 100;
  
  return {
    health_recommendations: [
      {
        title: isAirPoor ? 'Limit Outdoor Activity' : 'Enjoy Fresh Air',
        description: isAirPoor 
          ? 'Air quality is poor today. Consider staying indoors or wearing a mask if you must go outside.'
          : 'Air quality is good. Great day for outdoor activities!',
        priority: isAirPoor ? 'high' : 'low',
        icon: isAirPoor ? '😷' : '🌿'
      },
      {
        title: 'Stay Hydrated',
        description: 'Remember to drink plenty of water throughout the day.',
        priority: 'medium',
        icon: '💧'
      },
      {
        title: 'Sun Protection',
        description: 'Apply sunscreen if spending time outdoors.',
        priority: 'medium',
        icon: '☀️'
      }
    ],
    environment_actions: [
      {
        title: 'Use Public Transport',
        description: 'Consider taking public transport or carpooling to reduce emissions.',
        impact: 'high',
        icon: '🚌'
      },
      {
        title: 'Energy Conservation',
        description: 'Turn off lights and electronics when not in use.',
        impact: 'medium',
        icon: '💡'
      },
      {
        title: 'Reduce Water Usage',
        description: 'Take shorter showers and fix any leaky faucets.',
        impact: 'medium',
        icon: '🚿'
      }
    ],
    daily_checklist: [
      { id: 'check_1', task: 'Check air quality before going outside', category: 'health', completed: false },
      { id: 'check_2', task: 'Drink 8 glasses of water', category: 'health', completed: false },
      { id: 'check_3', task: 'Use reusable bags for shopping', category: 'eco', completed: false },
      { id: 'check_4', task: 'Turn off unused electronics', category: 'eco', completed: false },
      { id: 'check_5', task: 'Take a 10-minute walk', category: 'health', completed: false }
    ],
    risk_levels: {
      air_quality: {
        level: isAirPoor ? 'high' : 'low',
        message: isAirPoor ? 'Air quality is poor' : 'Air quality is good'
      },
      pollen: {
        level: 'moderate',
        message: 'Moderate pollen levels'
      },
      uv: {
        level: 'moderate',
        message: 'UV protection recommended'
      },
      outdoor_activity: {
        level: isAirPoor ? 'high' : 'low',
        message: isAirPoor ? 'Limit outdoor activities' : 'Good conditions for outdoor activities'
      }
    },
    summary: 'Environmental conditions are being monitored. Stay informed and take appropriate precautions.'
  };
}

export default { generateRecommendations };
