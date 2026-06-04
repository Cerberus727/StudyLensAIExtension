import React from 'react'
import ReactDOM from 'react-dom/client'
import Sidebar from './Sidebar.jsx'
import '../index.css'
import 'highlight.js/styles/github-dark.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Sidebar />
  </React.StrictMode>
)
