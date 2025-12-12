import { useState, useEffect } from 'react'
import './App.css'
import * as XLSX from 'xlsx'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import alasql from 'alasql'

function App() {
  const [expenses, setExpenses] = useState([])
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState('')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [categories, setCategories] = useState(['Food', 'Transport', 'Entertainment', 'Other'])
  const [newCategory, setNewCategory] = useState('')
  const [historyFilter, setHistoryFilter] = useState({ type: 'all', month: '', start: '', end: '' })
  const [view, setView] = useState('main')
  const [sqlQuery, setSqlQuery] = useState('')
  const [sqlResult, setSqlResult] = useState(null)
  const [tables, setTables] = useState([])

  useEffect(() => {
    alasql('CREATE TABLE IF NOT EXISTS expenses (id INT AUTO_INCREMENT PRIMARY KEY, description STRING, amount NUMBER, category STRING, date STRING)')
    alasql('CREATE TABLE IF NOT EXISTS categories (id INT AUTO_INCREMENT PRIMARY KEY, name STRING UNIQUE)')
    
    // Load data
    const expenses = alasql('SELECT * FROM expenses')
    setExpenses(expenses)
    
    const cats = alasql('SELECT name FROM categories')
    const catNames = [...new Set(cats.map(c => c.name))]
    setCategories(catNames.length ? catNames : ['Food', 'Transport', 'Entertainment', 'Other'])
    if (!catNames.length) {
      alasql('INSERT INTO categories (name) VALUES ("Food"), ("Transport"), ("Entertainment"), ("Other")')
    }

    // Load tables
    const tableList = alasql('SHOW TABLES')
    setTables(tableList.map(t => t.tableid))
  }, [])

  useEffect(() => {
    localStorage.setItem('expenses', JSON.stringify(expenses))
  }, [expenses])

  useEffect(() => {
    localStorage.setItem('categories', JSON.stringify(categories))
  }, [categories])

  const addExpense = () => {
    if (description && amount && category) {
      alasql('INSERT INTO expenses (description, amount, category, date) VALUES (?, ?, ?, ?)', [description, parseFloat(amount), category, date])
      // Reload expenses
      const expenses = alasql('SELECT * FROM expenses')
      setExpenses(expenses)
      setDescription('')
      setAmount('')
      setCategory('')
      setDate(new Date().toISOString().split('T')[0])
    }
  }

  const addCategory = () => {
    if (newCategory && !categories.includes(newCategory)) {
      alasql('INSERT INTO categories (name) VALUES (?)', [newCategory])
      setCategories([...categories, newCategory])
      setNewCategory('')
    }
  }

  const removeCategory = (cat) => {
    alasql('DELETE FROM categories WHERE name = ?', [cat])
    setCategories(categories.filter(c => c !== cat))
  }

  const executeQuery = () => {
    if (sqlQuery) {
      try {
        const result = alasql(sqlQuery)
        setSqlResult(result)
        // Reload data
        const expenses = alasql('SELECT * FROM expenses')
        setExpenses(expenses)
        const cats = alasql('SELECT name FROM categories')
        const catNames = [...new Set(cats.map(c => c.name))]
        setCategories(catNames)
        // Reload tables
        const tableList = alasql('SHOW TABLES')
        setTables(tableList.map(t => t.tableid))
      } catch (e) {
        setSqlResult('Error: ' + e.message)
      }
    }
  }

  const filteredExpenses = expenses.filter(exp => {
    if (!exp.date) return false
    if (historyFilter.type === 'month') {
      return exp.date.startsWith(historyFilter.month)
    } else if (historyFilter.type === 'range') {
      return exp.date >= historyFilter.start && exp.date <= historyFilter.end
    }
    return true
  }).sort((a,b) => {
    const dateA = new Date(a.date || '1970-01-01')
    const dateB = new Date(b.date || '1970-01-01')
    return dateB - dateA
  })

  const total = filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0)

  const exportToExcel = () => {
    const ws = XLSX.utils.json_to_sheet(filteredExpenses.map(exp => ({
      Date: exp.date,
      Description: exp.description,
      Amount: exp.amount,
      Category: exp.category
    })))
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Expenses')
    XLSX.writeFile(wb, 'expenses.xlsx')
  }

  const chartData = categories.map(cat => {
    const total = filteredExpenses.filter(exp => exp.category === cat).reduce((sum, exp) => sum + exp.amount, 0)
    return { category: cat, amount: total }
  })

  return (
    <div className="app">
      <button onClick={() => setView(view === 'main' ? 'db' : 'main')}>
        {view === 'main' ? 'Database Console' : 'Back to App'}
      </button>
      {view === 'main' ? (
        <>
          <h1>Expenses Tracker</h1>
          <div className="add-expense">
            <input value={description} onChange={e => setDescription(e.target.value)} placeholder="Description" />
            <input value={amount} onChange={e => setAmount(e.target.value)} placeholder="Amount" type="number" />
            <select value={category} onChange={e => setCategory(e.target.value)}>
              <option value="">Select Category</option>
              {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
            </select>
            <input value={date} onChange={e => setDate(e.target.value)} type="date" />
            <button onClick={addExpense}>Add Expense</button>
          </div>
          <div className="manage-categories">
            <h2>Manage Categories</h2>
            <input value={newCategory} onChange={e => setNewCategory(e.target.value)} placeholder="New Category" />
            <button onClick={addCategory}>Add Category</button>
            <ul>
              {categories.map(cat => (
                <li key={cat}>{cat} <button onClick={() => removeCategory(cat)}>Remove</button></li>
              ))}
            </ul>
          </div>
          <div className="history">
            <h2>History</h2>
            <select value={historyFilter.type} onChange={e => setHistoryFilter({...historyFilter, type: e.target.value})}>
              <option value="all">All</option>
              <option value="month">By Month</option>
              <option value="range">Date Range</option>
            </select>
            {historyFilter.type === 'month' && (
              <input value={historyFilter.month} onChange={e => setHistoryFilter({...historyFilter, month: e.target.value})} type="month" />
            )}
            {historyFilter.type === 'range' && (
              <>
                <input value={historyFilter.start} onChange={e => setHistoryFilter({...historyFilter, start: e.target.value})} type="date" placeholder="Start Date" />
                <input value={historyFilter.end} onChange={e => setHistoryFilter({...historyFilter, end: e.target.value})} type="date" placeholder="End Date" />
              </>
            )}
            <button onClick={exportToExcel}>Export to Excel</button>
            <div className="chart">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="category" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="amount" fill="#8884d8" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <h2>Total: ₹{total.toFixed(2)}</h2>
          <ul className="expenses-list">
            {filteredExpenses.map(exp => (
              <li key={exp.id}>{exp.date} - {exp.description} - ₹{exp.amount.toFixed(2)} ({exp.category})</li>
            ))}
          </ul>
        </>
      ) : (
        <div className="db-console">
          <h1>Database Console</h1>
          <div>
            <h3>Available Tables:</h3>
            <ul>
              {tables.map(table => <li key={table}>{table}</li>)}
            </ul>
          </div>
          <textarea value={sqlQuery} onChange={e => setSqlQuery(e.target.value)} placeholder="Enter SQL query" rows={10} cols={50} />
          <button onClick={executeQuery}>Execute</button>
          <div className="result">
            {sqlResult && typeof sqlResult === 'string' ? (
              <pre>{sqlResult}</pre>
            ) : sqlResult && Array.isArray(sqlResult) && sqlResult.length > 0 ? (
              <table>
                <thead>
                  <tr>
                    {Object.keys(sqlResult[0]).map(key => <th key={key}>{key}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {sqlResult.map((row, i) => (
                    <tr key={i}>
                      {Object.values(row).map((val, j) => <td key={j}>{String(val)}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : sqlResult ? (
              <pre>{JSON.stringify(sqlResult, null, 2)}</pre>
            ) : null}
          </div>
        </div>
      )}
    </div>
  )
}

export default App