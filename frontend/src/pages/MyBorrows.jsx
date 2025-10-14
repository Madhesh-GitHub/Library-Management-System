import { useState, useEffect } from 'react';
import { borrowService } from '../services/api';

const MyBorrows = () => {
  const [borrows, setBorrows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchBorrows();
  }, []);

  const fetchBorrows = async () => {
    try {
      const response = await borrowService.getMyHistory();
      setBorrows(response.data);
    } catch (error) {
      console.error('Error fetching borrows:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleReturn = async (borrowId) => {
    try {
      await borrowService.returnBook(borrowId);
      setMessage('Book returned successfully!');
      fetchBorrows();
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Failed to return book');
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return <div className="loading">Loading your borrows...</div>;
  }

  return (
    <div className="container">
      <h2>My Borrowed Books</h2>
      
      {message && (
        <div className={`alert ${message.includes('success') ? 'alert-success' : 'alert-error'}`}>
          {message}
        </div>
      )}
      
      {borrows.length === 0 ? (
        <p>You haven't borrowed any books yet.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Book Title</th>
              <th>Author</th>
              <th>Issue Date</th>
              <th>Due Date</th>
              <th>Return Date</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {borrows.map((borrow) => (
              <tr key={borrow._id}>
                <td>{borrow.bookId?.title || 'N/A'}</td>
                <td>{borrow.bookId?.author || 'N/A'}</td>
                <td>{formatDate(borrow.issueDate)}</td>
                <td>{formatDate(borrow.dueDate)}</td>
                <td>{borrow.returnDate ? formatDate(borrow.returnDate) : '-'}</td>
                <td>
                  <span style={{
                    padding: '0.25rem 0.75rem',
                    borderRadius: '4px',
                    backgroundColor: borrow.status === 'returned' ? '#27ae60' : '#e74c3c',
                    color: 'white'
                  }}>
                    {borrow.status}
                  </span>
                </td>
                <td>
                  {borrow.status === 'borrowed' && (
                    <button
                      className="btn btn-success"
                      onClick={() => handleReturn(borrow._id)}
                    >
                      Return
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default MyBorrows;