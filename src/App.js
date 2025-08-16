import React, { useState, useMemo } from 'react';
import { 
  UtensilsCrossed, Plus, Search, AlertTriangle, TrendingUp, TrendingDown, 
  ShoppingCart, Save, X, Package, DollarSign, Clock, ChefHat,
  Coffee, Pizza, Apple, Trash2
} from 'lucide-react';
import './App.css';

function App() {
  // Estado para platillos disponibles
  const [dishes, setDishes] = useState([
    { id: 1, name: 'Quesadillas (3 piezas)', category: 'Plato Principal', price: 45, stock: 25, minStock: 10, icon: '🌮' },
    { id: 2, name: 'Tacos de Guisado (4 piezas)', category: 'Plato Principal', price: 55, stock: 8, minStock: 15, icon: '🌯' },
    { id: 3, name: 'Sopa de Tortilla', category: 'Entrada', price: 35, stock: 12, minStock: 8, icon: '🍲' },
    { id: 4, name: 'Agua de Jamaica (1L)', category: 'Bebida', price: 25, stock: 5, minStock: 10, icon: '🥤' },
    { id: 5, name: 'Flan Casero', category: 'Postre', price: 30, stock: 15, minStock: 10, icon: '🍮' },
    { id: 6, name: 'Enchiladas Verdes', category: 'Plato Principal', price: 65, stock: 18, minStock: 10, icon: '🍽️' }
  ]);

  // Estado para ingredientes/materia prima
  const [ingredients, setIngredients] = useState([
    { id: 1, name: 'Tortillas', unit: 'kg', stock: 15, minStock: 5, cost: 20, icon: '🫓' },
    { id: 2, name: 'Queso Oaxaca', unit: 'kg', stock: 3, minStock: 5, cost: 120, icon: '🧀' },
    { id: 3, name: 'Pollo', unit: 'kg', stock: 8, minStock: 10, cost: 85, icon: '🍗' },
    { id: 4, name: 'Carne de Res', unit: 'kg', stock: 6, minStock: 8, cost: 140, icon: '🥩' },
    { id: 5, name: 'Tomate', unit: 'kg', stock: 12, minStock: 5, cost: 25, icon: '🍅' },
    { id: 6, name: 'Cebolla', unit: 'kg', stock: 8, minStock: 4, cost: 18, icon: '🧅' },
    { id: 7, name: 'Aceite', unit: 'L', stock: 4, minStock: 3, cost: 45, icon: '🛢️' },
    { id: 8, name: 'Crema', unit: 'L', stock: 2, minStock: 4, cost: 35, icon: '🥛' }
  ]);

  // Estado para historial de ventas
  const [salesHistory, setSalesHistory] = useState([
    { id: 1, time: '10:30', dish: 'Quesadillas (3 piezas)', quantity: 2, total: 90 },
    { id: 2, time: '11:15', dish: 'Sopa de Tortilla', quantity: 3, total: 105 },
    { id: 3, time: '12:00', dish: 'Tacos de Guisado (4 piezas)', quantity: 1, total: 55 }
  ]);

  // Estados de la interfaz
  const [activeView, setActiveView] = useState('dashboard');
  const [showAddDishModal, setShowAddDishModal] = useState(false);
  const [showAddIngredientModal, setShowAddIngredientModal] = useState(false);
  const [showSaleModal, setShowSaleModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Todos');

  // Estado para nuevo platillo
  const [newDish, setNewDish] = useState({
    name: '', category: '', price: 0, stock: 0, minStock: 0, icon: '🍽️'
  });

  // Estado para nuevo ingrediente
  const [newIngredient, setNewIngredient] = useState({
    name: '', unit: '', stock: 0, minStock: 0, cost: 0, icon: '📦'
  });

  // Estado para venta actual
  const [currentSale, setCurrentSale] = useState({
    items: []
  });

  const categories = ['Todos', 'Plato Principal', 'Entrada', 'Bebida', 'Postre'];

  // Calcular estadísticas
  const stats = useMemo(() => {
    const totalDishes = dishes.reduce((sum, d) => sum + d.stock, 0);
    const lowStockDishes = dishes.filter(d => d.stock < d.minStock).length;
    const lowStockIngredients = ingredients.filter(i => i.stock < i.minStock).length;
    const todaySales = salesHistory.reduce((sum, s) => sum + s.total, 0);
    const ingredientValue = ingredients.reduce((sum, i) => sum + (i.stock * i.cost), 0);
    
    return { 
      totalDishes, 
      lowStockDishes, 
      lowStockIngredients,
      todaySales,
      ingredientValue,
      totalSales: salesHistory.length
    };
  }, [dishes, ingredients, salesHistory]);

  // Filtrar platillos según búsqueda y categoría
  const filteredDishes = useMemo(() => {
    return dishes.filter(dish => {
      const matchesSearch = dish.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'Todos' || dish.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [dishes, searchTerm, selectedCategory]);

  // Función para agregar platillo al carrito de venta
  const addToSale = (dish) => {
    const existingItem = currentSale.items.find(item => item.id === dish.id);
    if (existingItem) {
      setCurrentSale({
        items: currentSale.items.map(item =>
          item.id === dish.id 
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      });
    } else {
      setCurrentSale({
        items: [...currentSale.items, { ...dish, quantity: 1 }]
      });
    }
  };

  // Función para procesar la venta
  const processSale = () => {
    const time = new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
    
    // Actualizar stock de platillos
    setDishes(dishes.map(dish => {
      const saleItem = currentSale.items.find(item => item.id === dish.id);
      if (saleItem) {
        return { ...dish, stock: dish.stock - saleItem.quantity };
      }
      return dish;
    }));

    // Agregar al historial de ventas
    currentSale.items.forEach(item => {
      setSalesHistory(prev => [...prev, {
        id: Date.now() + Math.random(),
        time,
        dish: item.name,
        quantity: item.quantity,
        total: item.price * item.quantity
      }]);
    });

    // Limpiar venta actual
    setCurrentSale({ items: [] });
    setShowSaleModal(false);
    alert('¡Venta registrada exitosamente! El stock se ha actualizado.');
  };

  // Función para agregar nuevo platillo
  const handleAddDish = () => {
    if(newDish.name && newDish.category && newDish.price > 0) {
      setDishes([...dishes, { 
        ...newDish, 
        id: Date.now(),
        price: parseFloat(newDish.price),
        stock: parseInt(newDish.stock),
        minStock: parseInt(newDish.minStock)
      }]);
      setNewDish({ name: '', category: '', price: 0, stock: 0, minStock: 0, icon: '🍽️' });
      setShowAddDishModal(false);
    } else {
      alert('Por favor completa todos los campos requeridos');
    }
  };

  // Función para agregar nuevo ingrediente
  const handleAddIngredient = () => {
    if(newIngredient.name && newIngredient.unit) {
      setIngredients([...ingredients, { 
        ...newIngredient, 
        id: Date.now(),
        stock: parseFloat(newIngredient.stock),
        minStock: parseFloat(newIngredient.minStock),
        cost: parseFloat(newIngredient.cost)
      }]);
      setNewIngredient({ name: '', unit: '', stock: 0, minStock: 0, cost: 0, icon: '📦' });
      setShowAddIngredientModal(false);
    } else {
      alert('Por favor completa todos los campos requeridos');
    }
  };

  // Función para eliminar platillo
  const handleDeleteDish = (id) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este platillo?')) {
      setDishes(dishes.filter(dish => dish.id !== id));
    }
  };

  // Función para eliminar ingrediente
  const handleDeleteIngredient = (id) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este ingrediente?')) {
      setIngredients(ingredients.filter(ingredient => ingredient.id !== id));
    }
  };

  // Componente Dashboard
  const Dashboard = () => (
    <div className="dashboard-content">
      <div className="stats-grid">
        <div className="stat-card gradient-orange">
          <div className="stat-content">
            <div>
              <p className="stat-label">Platillos Disponibles</p>
              <p className="stat-value">{stats.totalDishes}</p>
            </div>
            <UtensilsCrossed className="stat-icon" />
          </div>
        </div>

        <div className="stat-card gradient-green">
          <div className="stat-content">
            <div>
              <p className="stat-label">Ventas de Hoy</p>
              <p className="stat-value">${stats.todaySales}</p>
              <p className="stat-sublabel">{stats.totalSales} órdenes</p>
            </div>
            <DollarSign className="stat-icon" />
          </div>
        </div>

        <div className="stat-card gradient-red">
          <div className="stat-content">
            <div>
              <p className="stat-label">Stock Bajo</p>
              <p className="stat-value">{stats.lowStockDishes + stats.lowStockIngredients}</p>
              <p className="stat-sublabel">{stats.lowStockDishes} platos, {stats.lowStockIngredients} ingredientes</p>
            </div>
            <AlertTriangle className="stat-icon" />
          </div>
        </div>

        <div className="stat-card gradient-purple">
          <div className="stat-content">
            <div>
              <p className="stat-label">Valor Ingredientes</p>
              <p className="stat-value">${stats.ingredientValue.toFixed(0)}</p>
            </div>
            <Package className="stat-icon" />
          </div>
        </div>
      </div>

      <div className="alert-section">
        <h3 className="section-title">⚠️ Alertas de Stock Bajo</h3>
        <div className="alerts-grid">
          <div className="alert-column">
            <h4>Platillos</h4>
            {dishes.filter(d => d.stock < d.minStock).map(dish => (
              <div key={dish.id} className="alert-item">
                <span className="alert-icon">{dish.icon}</span>
                <div className="alert-info">
                  <p className="alert-name">{dish.name}</p>
                  <p className="alert-stock">Stock: {dish.stock} (Mín: {dish.minStock})</p>
                </div>
              </div>
            ))}
            {dishes.filter(d => d.stock < d.minStock).length === 0 && (
              <p className="no-alerts">Todo en orden ✅</p>
            )}
          </div>
          
          <div className="alert-column">
            <h4>Ingredientes</h4>
            {ingredients.filter(i => i.stock < i.minStock).map(ingredient => (
              <div key={ingredient.id} className="alert-item">
                <span className="alert-icon">{ingredient.icon}</span>
                <div className="alert-info">
                  <p className="alert-name">{ingredient.name}</p>
                  <p className="alert-stock">Stock: {ingredient.stock} {ingredient.unit} (Mín: {ingredient.minStock})</p>
                </div>
              </div>
            ))}
            {ingredients.filter(i => i.stock < i.minStock).length === 0 && (
              <p className="no-alerts">Todo en orden ✅</p>
            )}
          </div>
        </div>
      </div>

      <div className="recent-sales">
        <h3 className="section-title">💰 Ventas de Hoy</h3>
        <div className="sales-list">
          {salesHistory.slice(-5).reverse().map(sale => (
            <div key={sale.id} className="sale-item">
              <Clock className="sale-icon" />
              <span className="sale-time">{sale.time}</span>
              <span className="sale-dish">{sale.dish}</span>
              <span className="sale-quantity">x{sale.quantity}</span>
              <span className="sale-total">${sale.total}</span>
            </div>
          ))}
          {salesHistory.length === 0 && (
            <p className="no-alerts">No hay ventas registradas hoy</p>
          )}
        </div>
      </div>
    </div>
  );

  // Componente Vista de Platillos
  const DishesView = () => (
    <div className="dishes-view">
      <div className="view-header">
        <div className="search-controls">
          <div className="search-box">
            <Search className="search-icon" />
            <input
              type="text"
              placeholder="Buscar platillo..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <select
            className="category-select"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div className="action-buttons">
          <button onClick={() => setShowSaleModal(true)} className="btn-sale">
            <ShoppingCart size={20} /> Registrar Venta ({currentSale.items.length})
          </button>
          <button onClick={() => setShowAddDishModal(true)} className="btn-primary">
            <Plus size={20} /> Agregar Platillo
          </button>
        </div>
      </div>

      <div className="dishes-grid">
        {filteredDishes.map(dish => (
          <div key={dish.id} className={`dish-card ${dish.stock < dish.minStock ? 'low-stock' : ''}`}>
            <div className="dish-header">
              <span className="dish-icon">{dish.icon}</span>
              <span className="dish-category">{dish.category}</span>
            </div>
            <h3 className="dish-name">{dish.name}</h3>
            <div className="dish-price">${dish.price}</div>
            <div className="dish-stock">
              <span className={dish.stock < dish.minStock ? 'stock-low' : 'stock-normal'}>
                Stock: {dish.stock}
              </span>
              {dish.stock < dish.minStock && (
                <AlertTriangle className="warning-icon" size={16} />
              )}
            </div>
            <div className="dish-actions">
              <button 
                onClick={() => setDishes(dishes.map(d => 
                  d.id === dish.id ? {...d, stock: Math.max(0, d.stock - 1)} : d
                ))}
                className="btn-decrease"
                title="Disminuir stock"
              >
                <TrendingDown size={16} />
              </button>
              <button 
                onClick={() => setDishes(dishes.map(d => 
                  d.id === dish.id ? {...d, stock: d.stock + 1} : d
                ))}
                className="btn-increase"
                title="Aumentar stock"
              >
                <TrendingUp size={16} />
              </button>
              <button 
                onClick={() => addToSale(dish)}
                className="btn-add-sale"
                disabled={dish.stock === 0}
                title="Agregar a venta"
              >
                <ShoppingCart size={16} />
              </button>
              <button 
                onClick={() => handleDeleteDish(dish.id)}
                className="btn-delete"
                title="Eliminar platillo"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  // Componente Vista de Ingredientes
  const IngredientsView = () => (
    <div className="ingredients-view">
      <div className="view-header">
        <h2>Gestión de Ingredientes</h2>
        <button onClick={() => setShowAddIngredientModal(true)} className="btn-primary">
          <Plus size={20} /> Agregar Ingrediente
        </button>
      </div>

      <div className="ingredients-table">
        <table>
          <thead>
            <tr>
              <th>Ingrediente</th>
              <th>Stock Actual</th>
              <th>Stock Mínimo</th>
              <th>Costo por Unidad</th>
              <th>Valor Total</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {ingredients.map(ingredient => (
              <tr key={ingredient.id} className={ingredient.stock < ingredient.minStock ? 'low-stock-row' : ''}>
                <td>
                  <div className="ingredient-name">
                    <span className="ingredient-icon">{ingredient.icon}</span>
                    {ingredient.name}
                  </div>
                </td>
                <td>
                  <span className={ingredient.stock < ingredient.minStock ? 'stock-low' : ''}>
                    {ingredient.stock} {ingredient.unit}
                  </span>
                </td>
                <td>{ingredient.minStock} {ingredient.unit}</td>
                <td>${ingredient.cost}/{ingredient.unit}</td>
                <td className="value-cell">${(ingredient.stock * ingredient.cost).toFixed(2)}</td>
                <td>
                  <div className="table-actions">
                    <button 
                      onClick={() => setIngredients(ingredients.map(i => 
                        i.id === ingredient.id ? {...i, stock: Math.max(0, i.stock - 1)} : i
                      ))}
                      className="btn-action btn-decrease"
                      title="Disminuir stock"
                    >
                      -1
                    </button>
                    <button 
                      onClick={() => setIngredients(ingredients.map(i => 
                        i.id === ingredient.id ? {...i, stock: i.stock + 1} : i
                      ))}
                      className="btn-action btn-increase"
                      title="Aumentar stock"
                    >
                      +1
                    </button>
                    <button 
                      onClick={() => handleDeleteIngredient(ingredient.id)}
                      className="btn-action btn-delete"
                      title="Eliminar ingrediente"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div className="app">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <h1 className="app-title">
            <ChefHat size={24} /> FoodStock Pro
          </h1>
          <p className="app-subtitle">Control de Inventario de Comida</p>
        </div>
        
        <nav className="nav-menu">
          <button
            className={`nav-button ${activeView === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveView('dashboard')}
          >
            <Coffee size={20} />
            Dashboard
          </button>
          <button
            className={`nav-button ${activeView === 'dishes' ? 'active' : ''}`}
            onClick={() => setActiveView('dishes')}
          >
            <Pizza size={20} />
            Platillos
          </button>
          <button
            className={`nav-button ${activeView === 'ingredients' ? 'active' : ''}`}
            onClick={() => setActiveView('ingredients')}
          >
            <Apple size={20} />
            Ingredientes
          </button>
        </nav>

        <div className="sidebar-stats">
          <div className="sidebar-stat">
            <span>Ventas Hoy</span>
            <span className="stat-value-sidebar">${stats.todaySales}</span>
          </div>
          <div className="sidebar-stat">
            <span>Órdenes</span>
            <span className="stat-value-sidebar">{stats.totalSales}</span>
          </div>
          <div className="sidebar-stat">
            <span>Stock Bajo</span>
            <span className="stat-value-sidebar text-red">{stats.lowStockDishes + stats.lowStockIngredients}</span>
          </div>
        </div>
      </aside>

      {/* Contenido Principal */}
      <main className="main-content">
        <div className="page-header">
          <h1 className="page-title">
            {activeView === 'dashboard' && '📊 Dashboard'}
            {activeView === 'dishes' && '🍽️ Gestión de Platillos'}
            {activeView === 'ingredients' && '🥕 Gestión de Ingredientes'}
          </h1>
          <p className="page-subtitle">
            {activeView === 'dashboard' && 'Vista general de tu negocio'}
            {activeView === 'dishes' && 'Administra tus platillos y registra ventas'}
            {activeView === 'ingredients' && 'Control de materia prima'}
          </p>
        </div>

        {activeView === 'dashboard' && <Dashboard />}
        {activeView === 'dishes' && <DishesView />}
        {activeView === 'ingredients' && <IngredientsView />}
      </main>

      {/* Modal Agregar Platillo */}
      {showAddDishModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2 className="modal-title">Agregar Nuevo Platillo</h2>
              <button className="modal-close" onClick={() => setShowAddDishModal(false)}>
                <X size={24} />
              </button>
            </div>
            
            <div className="form-group">
              <label className="form-label">Nombre del Platillo *</label>
              <input
                type="text"
                className="form-input"
                value={newDish.name}
                onChange={(e) => setNewDish({...newDish, name: e.target.value})}
                placeholder="Ej: Tacos de Carnitas"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Categoría *</label>
                <select
                  className="form-select"
                  value={newDish.category}
                  onChange={(e) => setNewDish({...newDish, category: e.target.value})}
                >
                  <option value="">Seleccionar...</option>
                  <option value="Plato Principal">Plato Principal</option>
                  <option value="Entrada">Entrada</option>
                  <option value="Bebida">Bebida</option>
                  <option value="Postre">Postre</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Icono</label>
                <input
                  type="text"
                  className="form-input"
                  value={newDish.icon}
                  onChange={(e) => setNewDish({...newDish, icon: e.target.value})}
                  placeholder="🍽️"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Precio *</label>
                <input
                  type="number"
                  className="form-input"
                  value={newDish.price}
                  onChange={(e) => setNewDish({...newDish, price: e.target.value})}
                  placeholder="0.00"
                  min="0"
                  step="0.01"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Stock Inicial</label>
                <input
                  type="number"
                  className="form-input"
                  value={newDish.stock}
                  onChange={(e) => setNewDish({...newDish, stock: e.target.value})}
                  placeholder="0"
                  min="0"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Stock Mínimo</label>
              <input
                type="number"
                className="form-input"
                value={newDish.minStock}
                onChange={(e) => setNewDish({...newDish, minStock: e.target.value})}
                placeholder="10"
                min="0"
              />
            </div>

            <div className="modal-footer">
              <button className="btn-cancel" onClick={() => setShowAddDishModal(false)}>
                Cancelar
              </button>
              <button className="btn-save" onClick={handleAddDish}>
                <Save size={20} /> Guardar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Agregar Ingrediente */}
      {showAddIngredientModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2 className="modal-title">Agregar Nuevo Ingrediente</h2>
              <button className="modal-close" onClick={() => setShowAddIngredientModal(false)}>
                <X size={24} />
              </button>
            </div>
            
            <div className="form-group">
              <label className="form-label">Nombre del Ingrediente *</label>
              <input
                type="text"
                className="form-input"
                value={newIngredient.name}
                onChange={(e) => setNewIngredient({...newIngredient, name: e.target.value})}
                placeholder="Ej: Jitomate"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Unidad *</label>
                <select
                  className="form-select"
                  value={newIngredient.unit}
                  onChange={(e) => setNewIngredient({...newIngredient, unit: e.target.value})}
                >
                  <option value="">Seleccionar...</option>
                  <option value="kg">Kilogramos</option>
                  <option value="L">Litros</option>
                  <option value="pza">Piezas</option>
                  <option value="gr">Gramos</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Icono</label>
                <input
                  type="text"
                  className="form-input"
                  value={newIngredient.icon}
                  onChange={(e) => setNewIngredient({...newIngredient, icon: e.target.value})}
                  placeholder="📦"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Stock Inicial</label>
                <input
                  type="number"
                  className="form-input"
                  value={newIngredient.stock}
                  onChange={(e) => setNewIngredient({...newIngredient, stock: e.target.value})}
                  placeholder="0"
                  min="0"
                  step="0.1"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Stock Mínimo</label>
                <input
                  type="number"
                  className="form-input"
                  value={newIngredient.minStock}
                  onChange={(e) => setNewIngredient({...newIngredient, minStock: e.target.value})}
                  placeholder="5"
                  min="0"
                  step="0.1"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Costo por Unidad</label>
              <input
                type="number"
                className="form-input"
                value={newIngredient.cost}
                onChange={(e) => setNewIngredient({...newIngredient, cost: e.target.value})}
                placeholder="0.00"
                min="0"
                step="0.01"
              />
            </div>

            <div className="modal-footer">
              <button className="btn-cancel" onClick={() => setShowAddIngredientModal(false)}>
                Cancelar
              </button>
              <button className="btn-save" onClick={handleAddIngredient}>
                <Save size={20} /> Guardar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Venta */}
      {showSaleModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2 className="modal-title">🛒 Registrar Venta</h2>
              <button className="modal-close" onClick={() => setShowSaleModal(false)}>
                <X size={24} />
              </button>
            </div>
            
            <div className="sale-modal-content">
              {currentSale.items.length > 0 ? (
                <>
                  <div className="sale-items">
                    {currentSale.items.map(item => (
                      <div key={item.id} className="sale-item-row">
                        <div className="sale-item-info">
                          <div className="sale-item-name">{item.icon} {item.name}</div>
                          <div className="sale-item-price">${item.price} c/u</div>
                        </div>
                        <div className="sale-item-quantity">
                          <button 
                            className="quantity-btn"
                            onClick={() => {
                              if (item.quantity > 1) {
                                setCurrentSale({
                                  items: currentSale.items.map(i =>
                                    i.id === item.id ? {...i, quantity: i.quantity - 1} : i
                                  )
                                });
                              } else {
                                setCurrentSale({
                                  items: currentSale.items.filter(i => i.id !== item.id)
                                });
                              }
                            }}
                          >
                            -
                          </button>
                          <span className="quantity-value">{item.quantity}</span>
                          <button 
                            className="quantity-btn"
                            onClick={() => {
                              if (item.quantity < item.stock) {
                                setCurrentSale({
                                  items: currentSale.items.map(i =>
                                    i.id === item.id ? {...i, quantity: i.quantity + 1} : i
                                  )
                                });
                              }
                            }}
                          >
                            +
                          </button>
                        </div>
                        <div className="sale-item-total">${item.price * item.quantity}</div>
                      </div>
                    ))}
                  </div>
                  
                  <div className="sale-total-row">
                    <span>Total a Cobrar:</span>
                    <span className="sale-total-amount">
                      ${currentSale.items.reduce((sum, item) => sum + (item.price * item.quantity), 0)}
                    </span>
                  </div>
                </>
              ) : (
                <div className="empty-sale">
                  <ShoppingCart size={48} />
                  <p>No hay productos en la venta</p>
                  <p>Agrega productos desde la vista de platillos</p>
                </div>
              )}
            </div>

            <div className="modal-footer">
              <button className="btn-cancel" onClick={() => setShowSaleModal(false)}>
                Cancelar
              </button>
              <button 
                className="btn-save"
                onClick={processSale}
                disabled={currentSale.items.length === 0}
              >
                <ShoppingCart size={20} /> Confirmar Venta
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;