'use strict';

const crypto = require('crypto');

// In-memory book store. This boilerplate has no database;
// books live for the life of the server process.
const books = {};

function newId() {
  // 24-character hex string, same shape as a MongoDB ObjectId.
  return crypto.randomBytes(12).toString('hex');
}

function bookSummary(book) {
  return { _id: book._id, title: book.title, commentcount: book.comments.length };
}

function bookDetail(book) {
  return { _id: book._id, title: book.title, comments: book.comments };
}

module.exports = function (app) {

  app.route('/api/books')
    .get(function (req, res){
      //response will be array of book objects
      //json res format: [{"_id": bookid, "title": book_title, "commentcount": num_of_comments },...]
      const all = Object.values(books).map(bookSummary);
      res.json(all);
    })

    .post(function (req, res){
      let title = req.body.title;
      //response will contain new book object including atleast _id and title
      if (!title) {
        return res.send('missing required field title');
      }
      const book = { _id: newId(), title: title, comments: [] };
      books[book._id] = book;
      res.json(bookDetail(book));
    })

    .delete(function(req, res){
      //if successful response will be 'complete delete successful'
      Object.keys(books).forEach(function (id) { delete books[id]; });
      res.send('complete delete successful');
    });

  app.route('/api/books/:id')
    .get(function (req, res){
      let bookid = req.params.id;
      //json res format: {"_id": bookid, "title": book_title, "comments": [comment,comment,...]}
      const book = books[bookid];
      if (!book) {
        return res.send('no book exists');
      }
      res.json(bookDetail(book));
    })

    .post(function(req, res){
      let bookid = req.params.id;
      let comment = req.body.comment;
      //json res format same as .get
      const book = books[bookid];
      if (!book) {
        return res.send('no book exists');
      }
      if (!comment) {
        return res.send('missing required field comment');
      }
      book.comments.push(comment);
      res.json(bookDetail(book));
    })

    .delete(function(req, res){
      let bookid = req.params.id;
      const book = books[bookid];
      if (!book) {
        return res.send('no book exists');
      }
      delete books[bookid];
      res.send('delete successful');
    });

};
