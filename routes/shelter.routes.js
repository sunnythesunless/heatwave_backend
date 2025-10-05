const express = require('express');
const router = express.Router();

const {
  getNearestShelters,
  getSheltersByCity,
  getShelter,
  getDirections,
  createShelter,
  updateShelter,
  deleteShelter
} = require('../controllers/shelter.controller');

const {
  submitFeedback,
  getShelterFeedback
} = require('../controllers/feedback.controller');

const { protect, adminOnly } = require('../middleware/auth');

// Public routes
router.get('/nearest', getNearestShelters);
router.get('/city/:city', getSheltersByCity);
router.get('/:id', getShelter);
router.post('/:id/directions', getDirections);
router.get('/:id/feedback', getShelterFeedback);

// Protected routes
router.post('/:id/feedback', protect, submitFeedback);

// Admin only routes
router.post('/', protect, adminOnly, createShelter);
router.put('/:id', protect, adminOnly, updateShelter);
router.delete('/:id', protect, adminOnly, deleteShelter);

module.exports = router;
