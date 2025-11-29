import React, { useState } from 'react';
import './App.css';
import Grid from './components/Grid';

function App() {
  const [selectedAlgorithm, setSelectedAlgorithm] = useState('dijkstra');

  const visualizeAlgorithm = () => {
    console.log("Visualizing:", selectedAlgorithm);
  };

  const clearEntireGrid = () => {
  };

  const clearOnlyPath = () => {
  };

  return (
    <div className="App">
      {}
      <Grid />
    </div>
  );
}

export default App;
