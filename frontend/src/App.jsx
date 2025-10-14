import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import PrivateRoute from './components/PrivateRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Books from './pages/Books';
import BookForm from './pages/BookForm';
import MyBorrows from './pages/MyBorrows';
import Profile from './pages/Profile';
import Users from './pages/Users';
import BorrowRecords from './pages/BorrowRecords';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Navbar />
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            <Route path="/dashboard" element={
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            } />
            
            <Route path="/books" element={
              <PrivateRoute>
                <Books />
              </PrivateRoute>
            } />
            
            <Route path="/books/add" element={
              <PrivateRoute adminOnly>
                <BookForm />
              </PrivateRoute>
            } />
            
            <Route path="/books/edit/:id" element={
              <PrivateRoute adminOnly>
                <BookForm />
              </PrivateRoute>
            } />
            
            <Route path="/my-borrows" element={
              <PrivateRoute>
                <MyBorrows />
              </PrivateRoute>
            } />
            
            <Route path="/profile" element={
              <PrivateRoute>
                <Profile />
              </PrivateRoute>
            } />
            
            <Route path="/users" element={
              <PrivateRoute adminOnly>
                <Users />
              </PrivateRoute>
            } />
            
            <Route path="/borrow-records" element={
              <PrivateRoute adminOnly>
                <BorrowRecords />
              </PrivateRoute>
            } />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
