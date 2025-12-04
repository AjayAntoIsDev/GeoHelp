// Checklist Routes - Daily checklist management
import { Router } from 'express';
import { saveChecklist, getChecklist, updateChecklistItem, getChecklistHistory } from '../services/database.js';

const router = Router();

// Helper to get today's date string
function getTodayDate() {
  return new Date().toISOString().split('T')[0];
}

// GET /api/checklist/:userId - Get today's checklist
router.get('/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { date } = req.query;
    
    const checklistDate = date || getTodayDate();
    const checklist = await getChecklist(userId, checklistDate);
    
    if (!checklist) {
      return res.json({ 
        userId, 
        date: checklistDate, 
        items: [],
        message: 'No checklist found for this date' 
      });
    }
    
    res.json(checklist);
    
  } catch (error) {
    console.error('Get checklist error:', error);
    res.status(500).json({ 
      error: 'Failed to get checklist',
      message: error.message 
    });
  }
});

// POST /api/checklist/:userId - Save checklist for today
router.post('/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { items, date } = req.body;
    
    if (!items || !Array.isArray(items)) {
      return res.status(400).json({ 
        error: 'Missing or invalid field: items (must be an array)' 
      });
    }
    
    const checklistDate = date || getTodayDate();
    const checklist = await saveChecklist(userId, checklistDate, items);
    
    res.status(201).json(checklist);
    
  } catch (error) {
    console.error('Save checklist error:', error);
    res.status(500).json({ 
      error: 'Failed to save checklist',
      message: error.message 
    });
  }
});

// PATCH /api/checklist/:userId/item/:itemId - Toggle checklist item
router.patch('/:userId/item/:itemId', async (req, res) => {
  try {
    const { userId, itemId } = req.params;
    const { completed, date } = req.body;
    
    if (completed === undefined) {
      return res.status(400).json({ 
        error: 'Missing required field: completed' 
      });
    }
    
    const checklistDate = date || getTodayDate();
    const checklist = await updateChecklistItem(userId, checklistDate, itemId, completed);
    
    if (!checklist) {
      return res.status(404).json({ 
        error: 'Checklist or item not found' 
      });
    }
    
    res.json(checklist);
    
  } catch (error) {
    console.error('Update checklist item error:', error);
    res.status(500).json({ 
      error: 'Failed to update checklist item',
      message: error.message 
    });
  }
});

// GET /api/checklist/:userId/history - Get checklist history
router.get('/:userId/history', async (req, res) => {
  try {
    const { userId } = req.params;
    const { limit } = req.query;
    
    const history = await getChecklistHistory(userId, parseInt(limit) || 7);
    
    // Calculate completion stats
    const stats = history.map(checklist => ({
      date: checklist.date,
      total: checklist.items.length,
      completed: checklist.items.filter(i => i.completed).length,
      percentage: checklist.items.length > 0 
        ? Math.round((checklist.items.filter(i => i.completed).length / checklist.items.length) * 100)
        : 0
    }));
    
    res.json({
      history,
      stats,
      averageCompletion: stats.length > 0
        ? Math.round(stats.reduce((sum, s) => sum + s.percentage, 0) / stats.length)
        : 0
    });
    
  } catch (error) {
    console.error('Get checklist history error:', error);
    res.status(500).json({ 
      error: 'Failed to get checklist history',
      message: error.message 
    });
  }
});

export default router;
