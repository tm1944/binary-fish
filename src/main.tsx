import React from 'react';
import { hydrateRoot } from 'react-dom/client';
import { App } from './App';
import { projectPath, projects } from './playground/projects';
import './styles/index.css';

const pathname = window.location.pathname.replace(/\/index\.html$/, '/');
const project = projects.find(p => projectPath(p) === pathname);

hydrateRoot(document.getElementById('root')!,
  <React.StrictMode>
    <App project={project} />
  </React.StrictMode>
);
