const express = require('express');
const router = express.Router();
const Book = require('../models/Book');

// GET all books (with search + pagination)
router.get('/', async (req, res, next) => {
  try {
    const { author, genre, page = 1, limit = 10 } = req.query;
    const filter = {};
    if (author) filter.author = { $regex: author, $options: 'i' };
    if (genre) filter.genre = { $regex: genre, $options: 'i' };

    const books = await Book.find(filter)
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));

    const total = await Book.countDocuments(filter);

    res.status(200).json({
      success: true,
      count: books.length,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / limit),
      data: books
    });
  } catch (err) {
    next(err);
  }
});

// GET single book
router.get('/:id', async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ success: false, message: 'Book not found' });
    }
    res.status(200).json({ success: true, data: book });
  } catch (err) {
    next(err);
  }
});

// POST new book
router.post('/', async (req, res, next) => {
  try {
    const { title, author, price } = req.body;
    if (!title || !author || price === undefined) {
      return res.status(400).json({
        success: false,
        message: 'title, author, and price are required'
      });
    }
    const book = await Book.create(req.body);
    res.status(201).json({ success: true, data: book });
  } catch (err) {
    next(err);
  }
});

// PUT update book
router.put('/:id', async (req, res, next) => {
  try {
    const { title, author, price } = req.body;
    if (!title || !author || price === undefined) {
      return res.status(400).json({
        success: false,
        message: 'title, author, and price are required'
      });
    }
    const book = await Book.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!book) {
      return res.status(404).json({ success: false, message: 'Book not found' });
    }
    res.status(200).json({ success: true, data: book });
  } catch (err) {
    next(err);
  }
});

// DELETE book
router.delete('/:id', async (req, res, next) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);
    if (!book) {
      return res.status(404).json({ success: false, message: 'Book not found' });
    }
    res.status(200).json({ success: true, message: 'Book deleted', data: book });
  } catch (err) {
    next(err);
  }
});

module.exports = router;