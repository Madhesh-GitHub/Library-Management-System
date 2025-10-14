import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

const BookCard = ({ book, onBorrow, onEdit, onDelete }) => {
  const { user } = useContext(AuthContext);

  return (
    <div className="book-card">
      <h3>{book.title}</h3>
      <p><strong>Author:</strong> {book.author}</p>
      <p><strong>Genre:</strong> {book.genre}</p>
      <p><strong>ISBN:</strong> {book.ISBN}</p>
      <p><strong>Available:</strong> {book.availableCount} / {book.quantity}</p>
      
      <div className="book-actions">
        {user && user.role === 'member' && book.availableCount > 0 && (
          <button className="btn btn-success" onClick={() => onBorrow(book._id)}>
            Borrow
          </button>
        )}
        
        {user && user.role === 'admin' && (
          <>
            <button className="btn btn-primary" onClick={() => onEdit(book)}>
              Edit
            </button>
            <button className="btn btn-danger" onClick={() => onDelete(book._id)}>
              Delete
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default BookCard;