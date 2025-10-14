const express = require('express');
const router = express.Router();
const {
  borrowBook,
  returnBook,
  getMyBorrowHistory,
  getAllBorrows,
  issueBook
} = require('../controllers/borrowController');
const { protect, admin } = require('../middleware/authMiddleware');

router.post('/', protect, borrowBook);
router.post('/issue', protect, admin, issueBook);
router.put('/:id/return', protect, returnBook);
router.get('/my-history', protect, getMyBorrowHistory);
router.get('/', protect, admin, getAllBorrows);

module.exports = router;