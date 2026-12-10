import React from 'react';
import ItemsList from './components/ItemsList';
import './App.css';

function App() {
  return (
    <div className="App">
      <header className="App-header">
        <h1>Items Management</h1>
        <p>All items displayed without pagination</p>
      </header>
      <main>
        <ItemsList />
      </main>
    </div>
  );
}

export default App;
