const chaiHttp = require('chai-http');
const chai = require('chai');
const assert = chai.assert;
const server = require('../server');

chai.use(chaiHttp);

suite('Functional Tests', function() {

  let bookId;

  suite('POST /api/books => add book object', function() {

    test('Test POST /api/books with title', function(done) {
      chai.request(server)
        .post('/api/books')
        .send({ title: 'Test Book' })
        .end(function(err, res) {
          assert.equal(res.status, 200);
          assert.equal(res.body.title, 'Test Book');
          assert.isDefined(res.body._id);
          bookId = res.body._id;
          done();
        });
    });

    test('Test POST /api/books with no title given', function(done) {
      chai.request(server)
        .post('/api/books')
        .send({})
        .end(function(err, res) {
          assert.equal(res.status, 200);
          assert.equal(res.text, 'missing required field title');
          done();
        });
    });

  });

  suite('GET /api/books => array of books', function() {

    test('Test GET /api/books', function(done) {
      chai.request(server)
        .get('/api/books')
        .end(function(err, res) {
          assert.equal(res.status, 200);
          assert.isArray(res.body, 'response should be an array');
          assert.isAtLeast(res.body.length, 1);
          res.body.forEach(function(book) {
            assert.property(book, 'commentcount', 'Books in array should contain commentcount');
            assert.property(book, 'title', 'Books in array should contain title');
            assert.property(book, '_id', 'Books in array should contain _id');
          });
          done();
        });
    });

  });

  suite('GET /api/books/[id] => book object with [id]', function() {

    test('Test GET /api/books/[id] with id not in db', function(done) {
      chai.request(server)
        .get('/api/books/not-a-real-id')
        .end(function(err, res) {
          assert.equal(res.status, 200);
          assert.equal(res.text, 'no book exists');
          done();
        });
    });

    test('Test GET /api/books/[id] with valid id in db', function(done) {
      chai.request(server)
        .get('/api/books/' + bookId)
        .end(function(err, res) {
          assert.equal(res.status, 200);
          assert.equal(res.body._id, bookId);
          assert.equal(res.body.title, 'Test Book');
          assert.isArray(res.body.comments, 'response should contain a comments array');
          done();
        });
    });

  });

  suite('POST /api/books/[id] => add comment/expect book object with id', function() {

    test('Test POST /api/books/[id] with comment', function(done) {
      chai.request(server)
        .post('/api/books/' + bookId)
        .send({ comment: 'Test Comment' })
        .end(function(err, res) {
          assert.equal(res.status, 200);
          assert.equal(res.body._id, bookId);
          assert.include(res.body.comments, 'Test Comment');
          done();
        });
    });

    test('Test POST /api/books/[id] without comment field', function(done) {
      chai.request(server)
        .post('/api/books/' + bookId)
        .send({})
        .end(function(err, res) {
          assert.equal(res.status, 200);
          assert.equal(res.text, 'missing required field comment');
          done();
        });
    });

    test('Test POST /api/books/[id] with comment, id not in db', function(done) {
      chai.request(server)
        .post('/api/books/not-a-real-id')
        .send({ comment: 'Test Comment' })
        .end(function(err, res) {
          assert.equal(res.status, 200);
          assert.equal(res.text, 'no book exists');
          done();
        });
    });

  });

  suite('DELETE /api/books/[id] => delete book object id', function() {

    test('Test DELETE /api/books/[id] with valid id in db', function(done) {
      chai.request(server)
        .delete('/api/books/' + bookId)
        .end(function(err, res) {
          assert.equal(res.status, 200);
          assert.equal(res.text, 'delete successful');
          done();
        });
    });

    test('Test DELETE /api/books/[id] with  id not in db', function(done) {
      chai.request(server)
        .delete('/api/books/not-a-real-id')
        .end(function(err, res) {
          assert.equal(res.status, 200);
          assert.equal(res.text, 'no book exists');
          done();
        });
    });

  });

});
