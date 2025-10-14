import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { bookService, borrowService, authService } from '../services/api';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [stats, setStats] = useState({
    totalBooks: 0,
    availableBooks: 0,
    borrowedBooks: 0,
    totalUsers: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const booksResponse = await bookService.getAllBooks();
      const books = booksResponse.data;
      
      const totalBooks = books.length;
      const availableBooks = books.reduce((sum, book) => sum + book.availableCount, 0);
      
      if (user.role === 'admin') {
        const borrowsResponse = await borrowService.getAllBorrows();
        const usersResponse = await authService.getAllUsers();
        
        const activeBorrows = borrowsResponse.data.filter(b => b.status === 'borrowed').length;
        
        setStats({
          totalBooks,
          availableBooks,
          borrowedBooks: activeBorrows,
          totalUsers: usersResponse.data.length
        });
      } else {
        const myBorrowsResponse = await borrowService.getMyHistory();
        const activeBorrows = myBorrowsResponse.data.filter(b => b.status === 'borrowed').length;
        
        setStats({
          totalBooks,
          availableBooks,
          borrowedBooks: activeBorrows,
          totalUsers: 0
        });
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="container">
      <h2>Dashboard</h2>
      <p>Welcome back, {user.name}!</p>
      
      <div className="dashboard-grid">
        <div className="stat-card" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
          <h3>{stats.totalBooks}</h3>
          <p>Total Books</p>
        </div>
        
        <div className="stat-card" style={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' }}>
          <h3>{stats.availableBooks}</h3>
          <p>Available Books</p>
        </div>
        
        <div className="stat-card" style={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' }}>
          <h3>{stats.borrowedBooks}</h3>
          <p>{user.role === 'admin' ? 'Active Borrows' : 'My Active Borrows'}</p>
        </div>
        
        {user.role === 'admin' && (
          <div className="stat-card" style={{ background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)' }}>
            <h3>{stats.totalUsers}</h3>
            <p>Total Users</p>
          </div>
        )}
      </div>
      
      <div className="card" style={{ marginTop: '2rem' }}>
        <h3>Quick Actions</h3>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <a href="/books" className="btn btn-primary">Browse Books</a>
          <a href="/my-borrows" className="btn btn-success">My Borrowed Books</a>
          {user.role === 'admin' && (
            <>
              <a href="/books/add" className="btn btn-warning">Add New Book</a>
              <a href="/borrow-records" className="btn btn-primary">View All Borrows</a>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;