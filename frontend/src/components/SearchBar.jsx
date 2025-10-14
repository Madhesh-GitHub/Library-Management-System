import { useState } from 'react';

const SearchBar = ({ onSearch }) => {
  const [search, setSearch] = useState('');
  const [genre, setGenre] = useState('');
  const [author, setAuthor] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    onSearch({ search, genre, author });
  };

  const handleReset = () => {
    setSearch('');
    setGenre('');
    setAuthor('');
    onSearch({ search: '', genre: '', author: '' });
  };

  return (
    <form onSubmit={handleSearch} className="search-bar">
      <input
        type="text"
        placeholder="Search by title, author, or ISBN..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      <input
        type="text"
        placeholder="Filter by genre..."
        value={genre}
        onChange={(e) => setGenre(e.target.value)}
      />
      <input
        type="text"
        placeholder="Filter by author..."
        value={author}
        onChange={(e) => setAuthor(e.target.value)}
      />
      <button type="submit" className="btn btn-primary">Search</button>
      <button type="button" className="btn btn-warning" onClick={handleReset}>Reset</button>
    </form>
  );
};

export default SearchBar;