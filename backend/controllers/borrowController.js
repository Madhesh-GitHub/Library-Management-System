const Borrow = require('../models/Borrow');
const Book = require('../models/Book');

// @desc    Borrow a book
// @route   POST /api/borrow
// @access  Private
exports.borrowBook = async (req, res) => {
  try {
    const { bookId, dueDate } = req.body;

    // Check if book exists and is available
    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    if (book.availableCount <= 0) {
      return res.status(400).json({ message: 'Book not available for borrowing' });
    }

    // Check if user already borrowed this book and hasn't returned it
    const existingBorrow = await Borrow.findOne({
      userId: req.user._id,
      bookId,
      status: 'borrowed'
    });

    if (existingBorrow) {
      return res.status(400).json({ message: 'You have already borrowed this book' });
    }

    // Create borrow record
    const borrow = await Borrow.create({
      userId: req.user._id,
      bookId,
      dueDate: dueDate || new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)
    });

    // Decrease available count
    book.availableCount -= 1;
    await book.save();

    const populatedBorrow = await Borrow.findById(borrow._id)
      .populate('userId', 'name email')
      .populate('bookId', 'title author ISBN');

    res.status(201).json(populatedBorrow);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Return a book
// @route   PUT /api/borrow/:id/return
// @access  Private
exports.returnBook = async (req, res) => {
  try {
    const borrow = await Borrow.findById(req.params.id);

    if (!borrow) {
      return res.status(404).json({ message: 'Borrow record not found' });
    }

    // Check if user is authorized (admin or the borrower)
    if (req.user.role !== 'admin' && borrow.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (borrow.status === 'returned') {
      return res.status(400).json({ message: 'Book already returned' });
    }

    // Update borrow record
    borrow.returnDate = new Date();
    borrow.status = 'returned';
    await borrow.save();

    // Increase available count
    const book = await Book.findById(borrow.bookId);
    book.availableCount += 1;
    await book.save();

    const populatedBorrow = await Borrow.findById(borrow._id)
      .populate('userId', 'name email')
      .populate('bookId', 'title author ISBN');

    res.json(populatedBorrow);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get borrow history for logged-in user
// @route   GET /api/borrow/my-history
// @access  Private
exports.getMyBorrowHistory = async (req, res) => {
  try {
    const borrows = await Borrow.find({ userId: req.user._id })
      .populate('bookId', 'title author ISBN genre')
      .sort({ issueDate: -1 });

    res.json(borrows);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get all borrow records
// @route   GET /api/borrow
// @access  Private/Admin
exports.getAllBorrows = async (req, res) => {
  try {
    const borrows = await Borrow.find({})
      .populate('userId', 'name email')
      .populate('bookId', 'title author ISBN')
      .sort({ issueDate: -1 });

    res.json(borrows);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Issue book to user (Admin)
// @route   POST /api/borrow/issue
// @access  Private/Admin
exports.issueBook = async (req, res) => {
  try {
    const { userId, bookId, dueDate } = req.body;

    // Check if book exists and is available
    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    if (book.availableCount <= 0) {
      return res.status(400).json({ message: 'Book not available' });
    }

    // Check if user already borrowed this book
    const existingBorrow = await Borrow.findOne({
      userId,
      bookId,
      status: 'borrowed'
    });

    if (existingBorrow) {
      return res.status(400).json({ message: 'User has already borrowed this book' });
    }

    // Create borrow record
    const borrow = await Borrow.create({
      userId,
      bookId,
      dueDate: dueDate || new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)
    });

    // Decrease available count
    book.availableCount -= 1;
    await book.save();

    const populatedBorrow = await Borrow.findById(borrow._id)
      .populate('userId', 'name email')
      .populate('bookId', 'title author ISBN');

    res.status(201).json(populatedBorrow);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};