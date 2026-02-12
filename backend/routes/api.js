const express = require('express');
const router = express.Router();

// In-memory data storage for demonstration
let items = [
  { id: 1, title: 'Welcome to the app!', description: 'This is a sample item from the backend', created: new Date().toISOString() },
  { id: 2, title: 'Add your own items', description: 'Try adding new items using the form', created: new Date().toISOString() },
  { id: 3, title: 'Delete items', description: 'Click the delete button to remove items', created: new Date().toISOString() }
];

let nextId = 4;

// GET all items
router.get('/items', (req, res) => {
  res.json(items);
});

// GET single item
router.get('/items/:id', (req, res) => {
  const item = items.find(i => i.id === parseInt(req.params.id));
  if (!item) {
    return res.status(404).json({ error: 'Item not found' });
  }
  res.json(item);
});

// POST new item
router.post('/items', (req, res) => {
  const { title, description } = req.body;
  
  if (!title) {
    return res.status(400).json({ error: 'Title is required' });
  }
  
  const newItem = {
    id: nextId++,
    title,
    description: description || '',
    created: new Date().toISOString()
  };
  
  items.push(newItem);
  res.status(201).json(newItem);
});

// PUT update item
router.put('/items/:id', (req, res) => {
  const itemIndex = items.findIndex(i => i.id === parseInt(req.params.id));
  
  if (itemIndex === -1) {
    return res.status(404).json({ error: 'Item not found' });
  }
  
  const { title, description } = req.body;
  items[itemIndex] = {
    ...items[itemIndex],
    title: title || items[itemIndex].title,
    description: description !== undefined ? description : items[itemIndex].description
  };
  
  res.json(items[itemIndex]);
});

// DELETE item
router.delete('/items/:id', (req, res) => {
  const itemIndex = items.findIndex(i => i.id === parseInt(req.params.id));
  
  if (itemIndex === -1) {
    return res.status(404).json({ error: 'Item not found' });
  }
  
  const deletedItem = items.splice(itemIndex, 1)[0];
  res.json(deletedItem);
});

module.exports = router;
