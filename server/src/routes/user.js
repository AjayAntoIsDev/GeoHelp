// User Routes - User profile management
import { Router } from 'express';
import { createUser, getUserById, updateUser, deleteUser } from '../services/database.js';

const router = Router();

// POST /api/user - Create new user profile
router.post('/', async (req, res) => {
  try {
    const { location, allergies, healthConditions, commuteStyle, lifestyleGoals, name } = req.body;
    
    if (!location) {
      return res.status(400).json({ 
        error: 'Missing required field: location' 
      });
    }
    
    const userData = {
      name: name || 'User',
      location: {
        latitude: location.latitude,
        longitude: location.longitude,
        name: location.name || 'Unknown'
      },
      profile: {
        allergies: allergies || [],
        healthConditions: healthConditions || [],
        commuteStyle: commuteStyle || 'walking',
        lifestyleGoals: lifestyleGoals || ['health']
      },
      settings: {
        notifications: true,
        darkMode: false
      }
    };
    
    const user = await createUser(userData);
    
    res.status(201).json(user);
    
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ 
      error: 'Failed to create user',
      message: error.message 
    });
  }
});

// GET /api/user/:id - Get user profile
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const user = await getUserById(id);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json(user);
    
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ 
      error: 'Failed to get user',
      message: error.message 
    });
  }
});

// PUT /api/user/:id - Update user profile
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    const user = await updateUser(id, updates);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json(user);
    
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ 
      error: 'Failed to update user',
      message: error.message 
    });
  }
});

// PATCH /api/user/:id/profile - Update user health profile
router.patch('/:id/profile', async (req, res) => {
  try {
    const { id } = req.params;
    const { allergies, healthConditions, commuteStyle, lifestyleGoals } = req.body;
    
    const existingUser = await getUserById(id);
    
    if (!existingUser) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const profileUpdates = {
      profile: {
        ...existingUser.profile,
        ...(allergies !== undefined && { allergies }),
        ...(healthConditions !== undefined && { healthConditions }),
        ...(commuteStyle !== undefined && { commuteStyle }),
        ...(lifestyleGoals !== undefined && { lifestyleGoals })
      }
    };
    
    const user = await updateUser(id, profileUpdates);
    
    res.json(user);
    
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ 
      error: 'Failed to update profile',
      message: error.message 
    });
  }
});

// PATCH /api/user/:id/location - Update user location
router.patch('/:id/location', async (req, res) => {
  try {
    const { id } = req.params;
    const { latitude, longitude, name } = req.body;
    
    if (!latitude || !longitude) {
      return res.status(400).json({ 
        error: 'Missing required fields: latitude and longitude' 
      });
    }
    
    const user = await updateUser(id, {
      location: {
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        name: name || 'Unknown'
      }
    });
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json(user);
    
  } catch (error) {
    console.error('Update location error:', error);
    res.status(500).json({ 
      error: 'Failed to update location',
      message: error.message 
    });
  }
});

// DELETE /api/user/:id - Delete user
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const success = await deleteUser(id);
    
    if (!success) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.status(204).send();
    
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ 
      error: 'Failed to delete user',
      message: error.message 
    });
  }
});

export default router;
