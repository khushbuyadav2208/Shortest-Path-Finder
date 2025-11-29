import React, { useState, useEffect } from 'react';
import '../Styles/Grid.css';
import { dijkstra, getShortestPath } from '../Algorithm/Dijakshtra';

const INITIAL_ROWS = 20;
const INITIAL_COLS = 30;
const INITIAL_START_NODE = { row: 5, col: 5 };
const INITIAL_END_NODE = { row: 10, col: 15 };

const Grid = () => {
  const [grid, setGrid] = useState([]);
  const [mouseIsPressed, setMouseIsPressed] = useState(false);
  const [startNode, setStartNode] = useState(INITIAL_START_NODE);
  const [endNode, setEndNode] = useState(INITIAL_END_NODE);
  const [draggingNodeType, setDraggingNodeType] = useState(null);
  const [pathStatus, setPathStatus] = useState(""); // ✅ status message

  useEffect(() => {
    setGrid(createInitialGrid(INITIAL_ROWS, INITIAL_COLS));
  }, [startNode, endNode]);

  const handleMouseDown = (row, col) => {
    const node = grid[row][col];
    if (node.isStart) {
      setDraggingNodeType('start');
    } else if (node.isEnd) {
      setDraggingNodeType('end');
    } else {
      const newGrid = toggleWall(grid, row, col);
      setGrid(newGrid);
      setMouseIsPressed(true);
    }
  };

  const handleMouseEnter = (row, col) => {
    if (!mouseIsPressed || draggingNodeType) return;
    const newGrid = toggleWall(grid, row, col);
    setGrid(newGrid);
  };

  const handleMouseUp = (row, col) => {
    if (draggingNodeType === 'start') {
      setStartNode({ row, col });
    } else if (draggingNodeType === 'end') {
      setEndNode({ row, col });
    }
    setDraggingNodeType(null);
    setMouseIsPressed(false);
  };

  const visualizeDijkstra = () => {
    setPathStatus(""); // ✅ clear previous status

    const newGrid = grid.map(row =>
      row.map(node => ({
        ...node,
        isVisited: false,
        distance: Infinity,
        previousNode: null,
      }))
    );

    const start = newGrid[startNode.row][startNode.col];
    const end = newGrid[endNode.row][endNode.col];

    const { visitedNodesInOrder, pathFound } = dijkstra(newGrid, start, end);

    animateDijkstra(visitedNodesInOrder, () => {
      if (pathFound) {
        const shortestPath = getShortestPath(end);
        animateShortestPath(shortestPath);
      } else {
        setPathStatus("⚠️ Path not found!");
      }
    });
  };

  const animateDijkstra = (visitedNodes, callback) => {
    for (let i = 0; i <= visitedNodes.length; i++) {
      if (i === visitedNodes.length) {
        setTimeout(callback, 10 * i);
        return;
      }
      setTimeout(() => {
        const node = visitedNodes[i];
        const element = document.getElementById(`node-${node.row}-${node.col}`);
        if (element && !element.className.includes('node-start') && !element.className.includes('node-end')) {
          element.className = 'node node-visited';
        }
      }, 10 * i);
    }
  };

  const animateShortestPath = (nodesInShortestPathOrder) => {
    for (let i = 0; i < nodesInShortestPathOrder.length; i++) {
      setTimeout(() => {
        const node = nodesInShortestPathOrder[i];
        const element = document.getElementById(`node-${node.row}-${node.col}`);
        if (element && !element.className.includes('node-start') && !element.className.includes('node-end')) {
          element.className = 'node node-shortest-path';
        }
      }, 50 * i);
    }
  };

  const createInitialGrid = (rows, cols) => {
    const newGrid = [];
    for (let row = 0; row < rows; row++) {
      const currentRow = [];
      for (let col = 0; col < cols; col++) {
        currentRow.push(createNode(row, col));
      }
      newGrid.push(currentRow);
    }
    return newGrid;
  };

  const createNode = (row, col) => {
    return {
      row,
      col,
      isStart: row === startNode.row && col === startNode.col,
      isEnd: row === endNode.row && col === endNode.col,
      distance: Infinity,
      isVisited: false,
      isWall: false,
      previousNode: null,
    };
  };

  const toggleWall = (grid, row, col) => {
    if ((row === startNode.row && col === startNode.col) || (row === endNode.row && col === endNode.col)) {
      return grid;
    }
    const newGrid = grid.slice();
    const node = newGrid[row][col];
    const newNode = {
      ...node,
      isWall: !node.isWall,
    };
    newGrid[row][col] = newNode;
    return newGrid;
  };

  return (
    <>
      <button onClick={visualizeDijkstra} className="visualize-btn">
        Visualize Dijkstra's Algorithm
      </button>
      {/* ✅ Status message */}
      {pathStatus && <div className="status-msg">{pathStatus}</div>}
      <div className="grid">
        {grid.map((rowArr, rowIdx) => (
          <div key={rowIdx} className="grid-row">
            {rowArr.map((node, nodeIdx) => {
              const { row, col, isWall } = node;
              const isStart = row === startNode.row && col === startNode.col;
              const isEnd = row === endNode.row && col === endNode.col;

              let className = 'node';
              if (isStart) className += ' node-start';
              else if (isEnd) className += ' node-end';
              else if (isWall) className += ' node-wall';

              return (
                <div
                  key={nodeIdx}
                  id={`node-${row}-${col}`}
                  className={className}
                  onMouseDown={() => handleMouseDown(row, col)}
                  onMouseEnter={() => handleMouseEnter(row, col)}
                  onMouseUp={() => handleMouseUp(row, col)}
                ></div>
              );
            })}
          </div>
        ))}
      </div>
    </>
  );
};

export default Grid;
