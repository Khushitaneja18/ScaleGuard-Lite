import React, { useState, useCallback } from 'react';
import ReactFlow, { 
  MiniMap, 
  Controls, 
  Background, 
  useNodesState, 
  useEdgesState, 
  addEdge 
} from 'reactflow';
import 'reactflow/dist/style.css';
import { Save } from 'lucide-react';

const initialNodesDefault = [
  { id: '1', type: 'input', data: { label: 'User Traffic' }, position: { x: 250, y: 5 } },
];

export default function ArchitectureBuilder({ onSave, initialNodes, initialEdges }) {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes?.length ? initialNodes : initialNodesDefault);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges?.length ? initialEdges : []);

  const onConnect = useCallback((params) => setEdges((eds) => addEdge(params, eds)), [setEdges]);

  const onDragStart = (event, nodeType) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  };

  const onDragOver = useCallback((event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event) => {
      event.preventDefault();
      const type = event.dataTransfer.getData('application/reactflow');
      if (typeof type === 'undefined' || !type) return;

      const position = { x: event.clientX - 300, y: event.clientY - 100 }; // rough offset
      const newNode = {
        id: `node_${nodes.length + 1}`,
        type: 'default',
        className: `react-flow__node-${type.replace(' ', '').toLowerCase()}`,
        position,
        data: { label: type },
      };

      setNodes((nds) => nds.concat(newNode));
    },
    [nodes, setNodes]
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div className="panel-header" style={{ justifyContent: 'space-between' }}>
        <span>Architecture Builder</span>
        <button className="btn" onClick={() => onSave(nodes, edges)}>
          <Save size={16} /> Save Architecture
        </button>
      </div>
      <div style={{ display: 'flex', flex: 1, gap: '1rem', height: '500px' }}>
        <div style={{ width: '200px', padding: '10px', background: 'rgba(15,23,42,0.5)', borderRadius: '8px' }}>
          <div style={{ marginBottom: '10px', color: 'var(--text-muted)' }}>Drag components:</div>
          <div className="dndnode" onDragStart={(event) => onDragStart(event, 'Load Balancer')} draggable>Load Balancer</div>
          <div className="dndnode" onDragStart={(event) => onDragStart(event, 'API')} draggable>API Service</div>
          <div className="dndnode" onDragStart={(event) => onDragStart(event, 'Database')} draggable>Database</div>
          <div className="dndnode" onDragStart={(event) => onDragStart(event, 'Cache')} draggable>Cache</div>
          <div className="dndnode" onDragStart={(event) => onDragStart(event, 'Queue')} draggable>Queue</div>
        </div>
        <div style={{ flex: 1, border: '1px solid var(--border-color)', borderRadius: '8px', overflow: 'hidden' }}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onDrop={onDrop}
            onDragOver={onDragOver}
            fitView
          >
            <Background color="#ccc" gap={16} />
            <Controls />
            <MiniMap style={{ backgroundColor: '#1e293b' }} nodeColor="#3b82f6" />
          </ReactFlow>
        </div>
      </div>
    </div>
  );
}
