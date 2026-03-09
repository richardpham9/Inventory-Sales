const express = require('express');
const {
  getStaff,
  addStaff,
  editStaff,
  removeStaff
} = require('../controllers/staffController');

const router = express.Router();

router.get('/', getStaff);
router.post('/', addStaff);
router.put('/:id', editStaff);
router.delete('/:id', removeStaff);

module.exports = router;
