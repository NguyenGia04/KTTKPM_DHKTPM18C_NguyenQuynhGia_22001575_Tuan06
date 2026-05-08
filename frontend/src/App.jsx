import React, { useState, useEffect } from 'react';
import { userApi, foodApi, orderApi, paymentApi } from './api/config';
import { ShoppingCart, LogOut, Trash2, CheckCircle, CreditCard } from 'lucide-react';

function App() {
  const [user, setUser] = useState(null);
  const [foods, setFoods] = useState([]);
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]);
  const [view, setView] = useState('login'); // login, register, foods, cart, orders
  const [formData, setFormData] = useState({ username: '', password: '', fullName: '' });

  useEffect(() => {
    if (user) {
      fetchFoods();
      fetchOrders();
    }
  }, [user]);

  const fetchFoods = async () => {
    const res = await foodApi.get('/foods');
    setFoods(res.data);
  };

  const fetchOrders = async () => {
    const res = await orderApi.get(`/orders/user/${user.id}`);
    setOrders(res.data);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await userApi.post('/users/login', { username: formData.username, password: formData.password });
      setUser(res.data);
      setView('foods');
    } catch (err) {
      alert('Login failed!');
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      await userApi.post('/users/register', formData);
      alert('Registered! Please login.');
      setView('login');
    } catch (err) {
      alert('Registration failed!');
    }
  };

  const addToCart = (food) => {
    const existing = cart.find(item => item.foodId === food.id);
    if (existing) {
      setCart(cart.map(item => item.foodId === food.id ? { ...item, quantity: item.quantity + 1 } : item));
    } else {
      setCart([...cart, { foodId: food.id, name: food.name, price: food.price, quantity: 1 }]);
    }
  };

  const removeFromCart = (foodId) => {
    setCart(cart.filter(item => item.foodId !== foodId));
  };

  const createOrder = async () => {
    try {
      const orderData = {
        userId: user.id,
        items: cart.map(item => ({ foodId: item.foodId, quantity: item.quantity }))
      };
      const res = await orderApi.post('/orders', orderData);
      alert('Order created! Please pay.');
      setCart([]);
      fetchOrders();
      setView('orders');
    } catch (err) {
      alert('Order failed!');
    }
  };

  const handlePayment = async (orderId, method) => {
    try {
      await paymentApi.post('/payments', { orderId, method });
      alert('Payment successful!');
      fetchOrders();
    } catch (err) {
      alert('Payment failed!');
    }
  };

  if (!user) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <div className="card glass" style={{ width: '400px' }}>
          <h1 style={{ textAlign: 'center', marginBottom: '2rem' }}>{view === 'login' ? 'Login' : 'Register'}</h1>
          <form onSubmit={view === 'login' ? handleLogin : handleRegister}>
            <input type="text" placeholder="Username" onChange={e => setFormData({...formData, username: e.target.value})} />
            <input type="password" placeholder="Password" onChange={e => setFormData({...formData, password: e.target.value})} />
            {view === 'register' && (
              <input type="text" placeholder="Full Name" onChange={e => setFormData({...formData, fullName: e.target.value})} />
            )}
            <button className="btn-primary" style={{ width: '100%' }}>{view === 'login' ? 'Sign In' : 'Sign Up'}</button>
          </form>
          <p style={{ textAlign: 'center', marginTop: '1rem', color: 'var(--text-muted)' }}>
            {view === 'login' ? "Don't have an account? " : "Already have an account? "}
            <span style={{ color: 'var(--primary)', cursor: 'pointer' }} onClick={() => setView(view === 'login' ? 'register' : 'login')}>
              {view === 'login' ? 'Register' : 'Login'}
            </span>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <nav className="nav">
        <h2 style={{ margin: 0, background: 'linear-gradient(to right, #818cf8, #c084fc)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          MiniFood
        </h2>
        <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
          <span style={{ cursor: 'pointer' }} onClick={() => setView('foods')}>Menu</span>
          <span style={{ cursor: 'pointer' }} onClick={() => setView('orders')}>My Orders</span>
          <div style={{ cursor: 'pointer', position: 'relative' }} onClick={() => setView('cart')}>
            <ShoppingCart size={24} />
            {cart.length > 0 && <span style={{ position: 'absolute', top: -10, right: -10, background: 'red', borderRadius: '50%', padding: '2px 6px', fontSize: '10px' }}>{cart.length}</span>}
          </div>
          <LogOut style={{ cursor: 'pointer' }} onClick={() => setUser(null)} />
        </div>
      </nav>

      <div style={{ padding: '2rem' }}>
        {view === 'foods' && (
          <div>
            <h1 style={{ marginBottom: '2rem' }}>Delicious Food for You</h1>
            <div className="food-grid">
              {foods.map(food => (
                <div key={food.id} className="card">
                  <img src={food.imageUrl} alt={food.name} style={{ width: '100%', borderRadius: '0.5rem', marginBottom: '1rem' }} />
                  <h3>{food.name}</h3>
                  <p style={{ color: 'var(--text-muted)' }}>{food.description}</p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem' }}>
                    <span style={{ fontWeight: 'bold', color: 'var(--accent)' }}>{food.price.toLocaleString()}đ</span>
                    <button className="btn-primary" onClick={() => addToCart(food)}>Add to Cart</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {view === 'cart' && (
          <div className="card glass" style={{ maxWidth: '800px', margin: '0 auto' }}>
            <h1>Your Cart</h1>
            {cart.length === 0 ? <p>Cart is empty</p> : (
              <div>
                {cart.map(item => (
                  <div key={item.foodId} style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem 0', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                    <div>
                      <h4>{item.name}</h4>
                      <p>Qty: {item.quantity}</p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <span>{(item.price * item.quantity).toLocaleString()}đ</span>
                      <Trash2 color="#ef4444" style={{ cursor: 'pointer' }} onClick={() => removeFromCart(item.foodId)} />
                    </div>
                  </div>
                ))}
                <div style={{ marginTop: '2rem', textAlign: 'right' }}>
                  <h3>Total: {cart.reduce((sum, item) => sum + (item.price * item.quantity), 0).toLocaleString()}đ</h3>
                  <button className="btn-primary" style={{ marginTop: '1rem' }} onClick={createOrder}>Place Order</button>
                </div>
              </div>
            )}
          </div>
        )}

        {view === 'orders' && (
          <div style={{ maxWidth: '900px', margin: '0 auto' }}>
            <h1>My Orders</h1>
            {orders.map(order => (
              <div key={order.id} className="card" style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <h3>Order #{order.id}</h3>
                  <span style={{ 
                    padding: '0.25rem 0.75rem', 
                    borderRadius: '1rem', 
                    fontSize: '0.875rem',
                    background: order.status === 'PAID' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)',
                    color: order.status === 'PAID' ? '#10b981' : '#f59e0b'
                  }}>
                    {order.status}
                  </span>
                </div>
                <div style={{ margin: '1rem 0' }}>
                  {order.items.map(item => (
                    <div key={item.id} style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                      Food ID: {item.foodId} - Qty: {item.quantity}
                    </div>
                  ))}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: '600' }}>Total: {order.totalAmount.toLocaleString()}đ</span>
                  {order.status === 'PENDING' && (
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button className="btn-primary" style={{ background: '#3b82f6' }} onClick={() => handlePayment(order.id, 'BANKING')}>
                        <CreditCard size={16} style={{ marginRight: '0.5rem' }} /> Banking
                      </button>
                      <button className="btn-primary" style={{ background: '#6b7280' }} onClick={() => handlePayment(order.id, 'COD')}>
                        COD
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
