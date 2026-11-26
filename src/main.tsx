import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import './index.css';
import { Layout } from './components/ui';
import Home from './pages/Home';
import ToolPage from './pages/ToolPage';
import NotFound, { About, Contact, Privacy, Terms } from './pages/Static';
ReactDOM.createRoot(document.getElementById('root')!).render(<React.StrictMode><BrowserRouter><Layout><Routes>
  <Route path="/" element={<Home />} /><Route path="/tools/:slug" element={<ToolPage />} />
  <Route path="/about" element={<About />} /><Route path="/contact" element={<Contact />} /><Route path="/privacy" element={<Privacy />} /><Route path="/terms" element={<Terms />} /><Route path="*" element={<NotFound />} />
</Routes></Layout></BrowserRouter></React.StrictMode>);
