import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { bookService, borrowService } from '../services/api';
import BookCard from '../components/BookCard';
import SearchBar from '../components/SearchBar';

const Books = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchBooks();
  }, []);

  const fetchBooks = async (params = {}) => {
    try {
      const response = await bookService.getAllBooks(params);
      setBooks(response.data);
    } catch (error) {
      console.error('Error fetching books:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (searchParams) => {
    setLoading(true);
    fetchBooks(searchParams);
  };

  const handleBorrow = async (bookId) => {
    try {
      await borrowService.borrowBook({ bookId });
      setMessage('Book borrowed successfully!');
      fetchBooks();
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Failed to borrow book');
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const handleEdit = (book) => {
    navigate(`/books/edit/${book._id}`, { state: { book } });
  };

  const handleDelete = async (bookId) => {
    if (window.confirm('Are you sure you want to delete this book?')) {
      try {
        await bookService.deleteBook(bookId);
        setMessage('Book deleted successfully!');
        fetchBooks();
        setTimeout(() => setMessage(''), 3000);
      } catch (error) {
        setMessage(error.response?.data?.message || 'Failed to delete book');
        setTimeout(() => setMessage(''), 3000);
      }
    }
  };

  if (loading) {
    return <div className="loading">Loading books...</div>;
  }

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>Books Library</h2>
        {user && user.role === 'admin' && (
          <button className="btn btn-primary" onClick={() => navigate('/books/add')}>
            + Add New Book
          </button>
        )}
      </div>
      
      {message && (
        <div className={`alert ${message.includes('success') ? 'alert-success' : 'alert-error'}`}>
          {message}
        </div>
      )}
      
      <SearchBar onSearch={handleSearch} />
      
      {books.length === 0 ? (
        <p>No books found.</p>
      ) : (
        <div className="book-grid">
          {books.map((book) => (
            <BookCard
              key={book._id}
              book={book}
              onBorrow={handleBorrow}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Books;