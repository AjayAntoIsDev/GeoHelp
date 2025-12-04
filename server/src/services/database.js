// Local JSON database using lowdb
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { Low } from 'lowdb';
import { JSONFile } from 'lowdb/node';
import { v4 as uuidv4 } from 'uuid';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Database file paths
const dbPath = join(__dirname, '../../data');

// Default data structure
const defaultData = {
  users: [],
  checklists: []
};

// Initialize database
let db;

async function initDb() {
  if (db) return db;
  
  const file = join(dbPath, 'db.json');
  const adapter = new JSONFile(file);
  db = new Low(adapter, defaultData);
  
  await db.read();
  
  // Initialize with default data if empty
  db.data ||= defaultData;
  await db.write();
  
  return db;
}

// User operations
export async function createUser(userData) {
  const database = await initDb();
  
  const user = {
    id: uuidv4(),
    ...userData,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  
  database.data.users.push(user);
  await database.write();
  
  return user;
}

export async function getUserById(userId) {
  const database = await initDb();
  return database.data.users.find(u => u.id === userId);
}

export async function updateUser(userId, updates) {
  const database = await initDb();
  const userIndex = database.data.users.findIndex(u => u.id === userId);
  
  if (userIndex === -1) {
    return null;
  }
  
  database.data.users[userIndex] = {
    ...database.data.users[userIndex],
    ...updates,
    updatedAt: new Date().toISOString()
  };
  
  await database.write();
  return database.data.users[userIndex];
}

export async function deleteUser(userId) {
  const database = await initDb();
  const userIndex = database.data.users.findIndex(u => u.id === userId);
  
  if (userIndex === -1) {
    return false;
  }
  
  database.data.users.splice(userIndex, 1);
  await database.write();
  return true;
}

// Checklist operations
export async function saveChecklist(userId, date, items) {
  const database = await initDb();
  
  const existingIndex = database.data.checklists.findIndex(
    c => c.userId === userId && c.date === date
  );
  
  const checklist = {
    id: existingIndex >= 0 ? database.data.checklists[existingIndex].id : uuidv4(),
    userId,
    date,
    items,
    updatedAt: new Date().toISOString()
  };
  
  if (existingIndex >= 0) {
    database.data.checklists[existingIndex] = checklist;
  } else {
    checklist.createdAt = new Date().toISOString();
    database.data.checklists.push(checklist);
  }
  
  await database.write();
  return checklist;
}

export async function getChecklist(userId, date) {
  const database = await initDb();
  return database.data.checklists.find(
    c => c.userId === userId && c.date === date
  );
}

export async function updateChecklistItem(userId, date, itemId, completed) {
  const database = await initDb();
  const checklistIndex = database.data.checklists.findIndex(
    c => c.userId === userId && c.date === date
  );
  
  if (checklistIndex === -1) {
    return null;
  }
  
  const checklist = database.data.checklists[checklistIndex];
  const itemIndex = checklist.items.findIndex(i => i.id === itemId);
  
  if (itemIndex === -1) {
    return null;
  }
  
  checklist.items[itemIndex].completed = completed;
  checklist.updatedAt = new Date().toISOString();
  
  await database.write();
  return checklist;
}

export async function getChecklistHistory(userId, limit = 7) {
  const database = await initDb();
  return database.data.checklists
    .filter(c => c.userId === userId)
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, limit);
}

export default {
  initDb,
  createUser,
  getUserById,
  updateUser,
  deleteUser,
  saveChecklist,
  getChecklist,
  updateChecklistItem,
  getChecklistHistory
};
