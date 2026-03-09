const path = require('path');
const { readJSON, writeJSON } = require('../utils/fileHelper');
const { v4: uuidv4 } = require('uuid');

const dataPath = path.join(__dirname, '..', 'data', 'staff.json');

const listStaff = async ({ q, page = 1, limit = 10 }) => {
  const staff = await readJSON(dataPath, []);
  let filtered = staff;

  if (q) {
    const keyword = q.toLowerCase();
    filtered = staff.filter(
      (s) =>
        s.name.toLowerCase().includes(keyword) ||
        s.phone.toLowerCase().includes(keyword)
    );
  }

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const start = (page - 1) * limit;
  const items = filtered.slice(start, start + limit);

  return { items, total, page, limit, totalPages };
};

const createStaff = async ({ name, phone }) => {
  const staff = await readJSON(dataPath, []);
  const now = new Date().toISOString();
  const item = {
    id: uuidv4(),
    name: name.trim(),
    phone: phone.trim(),
    createdAt: now,
    updatedAt: now
  };
  staff.unshift(item);
  await writeJSON(dataPath, staff);
  return item;
};

const updateStaff = async (id, payload) => {
  const staff = await readJSON(dataPath, []);
  const idx = staff.findIndex((s) => s.id === id);
  if (idx === -1) return null;

  const updated = {
    ...staff[idx],
    ...payload,
    name: typeof payload.name === 'string' ? payload.name.trim() : staff[idx].name,
    phone: typeof payload.phone === 'string' ? payload.phone.trim() : staff[idx].phone,
    updatedAt: new Date().toISOString()
  };
  staff[idx] = updated;
  await writeJSON(dataPath, staff);
  return updated;
};

const deleteStaff = async (id) => {
  const staff = await readJSON(dataPath, []);
  const idx = staff.findIndex((s) => s.id === id);
  if (idx === -1) return null;
  const removed = staff.splice(idx, 1)[0];
  await writeJSON(dataPath, staff);
  return removed;
};

const getStaffById = async (id) => {
  const staff = await readJSON(dataPath, []);
  return staff.find((s) => s.id === id);
};

module.exports = {
  listStaff,
  createStaff,
  updateStaff,
  deleteStaff,
  getStaffById
};
