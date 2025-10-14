import { useState, useEffect } from 'react';
import { borrowService, authService, bookService } from '../services/api';

const BorrowRecords = () => {
  const [borrows, setBorrows] = useState([]);
  const [users, setUsers] = useState([]);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [showIssueForm, setShowIssueForm] = useState(false);
  const [issueData, setIssueData] = useState({
    userId: '',
    bookId: '',
    dueDate: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [borrowsRes, usersRes, booksRes] = await Promise.all([
        borrowService.getAllBorrows(),
        authService.getAllUsers(),
        bookService.getAllBooks()
      ]);
      
      setBorrows(borrowsRes.data);
      setUsers(usersRes.data);
      setBooks(booksRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleReturn = async (borrowId) => {
    try {
      await borrowService.returnBook(borrowId);
      setMessage('Book returned successfully!');
      fetchData();
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Failed to return book');
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const handleIssueBook = async (e) => {
    e.preventDefault();
    try {
      await borrowService.issueBook(issueData);
      setMessage('Book issued successfully!');
      setShowIssueForm(false);
      setIssueData({ userId: '', bookId: '', dueDate: '' });
      fetchData();
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Failed to issue book');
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
    return <div className="loading">Loading borrow records...</div>;
  }

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>All Borrow Records</h2>
        <button className="btn btn-primary" onClick={() => setShowIssueForm(!showIssueForm)}>
          {showIssueForm ? 'Cancel' : '+ Issue Book'}
        </button>
      </div>
      
      {message && (
        <div className={`alert ${message.includes('success') ? 'alert-success' : 'alert-error'}`}>
          {message}
        </div>
      )}
      
      {showIssueForm && (
        <div className="card" style={{ marginTop: '1rem' }}>
          <h3>Issue Book to User</h3>
          <form onSubmit={handleIssueBook}>
            <div className="form-group">
              <label>User</label>
              <select
                value={issueData.userId}
                onChange={(e) => setIssueData({ ...issueData, userId: e.target.value })}
                required
              >
                <option value="">Select User</option>
                {users.filter(u => u.role === 'member').map(user => (
                  <option key={user._id} value={user._id}>{user.name} ({user.email})</option>
                ))}
              </select>
            </div>
            
            <div className="form-group">
              <label>Book</label>
              <select
                value={issueData.bookId}
                onChange={(e) => setIssueData({ ...issueData, bookId: e.target.value })}
                required
              >
                <option value="">Select Book</option>
                {books.filter(b => b.availableCount > 0).map(book => (
                  <option key={book._id} value={book._id}>
                    {book.title} by {book.author} (Available: {book.availableCount})
                  </option>
                ))}
              </select>
            </div>
            
            <div className="form-group">
              <label>Due Date</label>
              <input
                type="date"
                value={issueData.dueDate}
                onChange={(e) => setIssueData({ ...issueData, dueDate: e.target.value })}
                min={new Date().toISOString().split('T')[0]}
              />
            </div>
            
            <button type="submit" className="btn btn-success">Issue Book</button>
          </form>
        </div>
      )}
      
      {borrows.length === 0 ? (
        <p>No borrow records found.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>User</th>
              <th>Book</th>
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
                <td>{borrow.userId?.name || 'N/A'}</td>
                <td>{borrow.bookId?.title || 'N/A'}</td>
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

export default BorrowRecords;