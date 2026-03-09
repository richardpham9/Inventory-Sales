const {
  listStaff,
  createStaff,
  updateStaff,
  deleteStaff
} = require('../services/staffService');
const { validateStaffInput } = require('../utils/validator');

const getStaff = async (req, res, next) => {
  try {
    const { q, page = 1, limit = 10 } = req.query;
    const data = await listStaff({
      q,
      page: Number(page),
      limit: Number(limit)
    });
    res.json(data);
  } catch (err) {
    next(err);
  }
};

const addStaff = async (req, res, next) => {
  try {
    const { valid, errors } = validateStaffInput(req.body);
    if (!valid) return res.status(400).json({ message: 'Invalid data', errors });

    const item = await createStaff(req.body);
    res.status(201).json(item);
  } catch (err) {
    next(err);
  }
};

const editStaff = async (req, res, next) => {
  try {
    const { valid, errors } = validateStaffInput(req.body, true);
    if (!valid) return res.status(400).json({ message: 'Invalid data', errors });

    const updated = await updateStaff(req.params.id, req.body);
    if (!updated) return res.status(404).json({ message: 'Staff not found' });

    res.json(updated);
  } catch (err) {
    next(err);
  }
};

const removeStaff = async (req, res, next) => {
  try {
    const removed = await deleteStaff(req.params.id);
    if (!removed) return res.status(404).json({ message: 'Staff not found' });

    res.json({ message: 'Deleted', data: removed });
  } catch (err) {
    next(err);
  }
};

module.exports = { getStaff, addStaff, editStaff, removeStaff };
