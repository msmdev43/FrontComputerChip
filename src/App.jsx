import { CustomerProvider } from './context/CustomerContext';
import MyAccount from './pages/MyAccount';
import MyOrders from './pages/MyOrders';
// C:\xampp\htdocs\FrontComputerChip\src\App.jsx
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AdminProvider } from './context/AdminContext'
import { CartProvider } from './context/CartContext' 
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import CartDrawer from './components/CartDrawer'
import ScrollToTop from './components/ScrollToTop'
import Home from './pages/Home'
import NotFound from './components/NotFound'
import Productos from './pages/Productos'
import ProductDetail from './pages/ProductDetail'
import Ofertas from './pages/Ofertas'        
import Contacto from './pages/Contacto'
import Login from './pages/Login'      
import Register from './pages/Register'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import ComoComprar from './pages/ComoComprar'
import ArmaTuPc from './pages/ArmaTuPc'
import AdminRoutes from './routes/AdminRoutes'
import BackToTop from './components/BackToTop';
import BenefitsBanner from './components/BenefitsBanner';
import MyFavorites from './pages/MyFavorites';
import './App.css'

function App() {
  return (
    <CustomerProvider><AdminProvider>
      <CartProvider>
        <BrowserRouter>
          <ScrollToTop />
          <CartDrawer />
          <Routes>
            <Route path="/admin/*" element={<AdminRoutes />} />
            
            <Route path="/*" element={
              <div className="app-container">
                <BenefitsBanner />
                <Navbar />
                <div className="main-content">
                  <div className="content-wrapper" tabIndex={-1}>
                    <Routes>
                      <Route path="/" element={<Home />} />
                      <Route path="/productos" element={<Productos />} />
                      <Route path="/productos/:slug/:id" element={<ProductDetail />} />
                      <Route path="/productos/:id" element={<ProductDetail />} />
                      <Route path="/ofertas" element={<Ofertas />} /> 
                      <Route path="/contacto" element={<Contacto />} />
                      <Route path="/login" element={<Login />} />      
                      <Route path="/registro" element={<Register />} />
                      <Route path="/mi-cuenta" element={<MyAccount />} />
                      <Route path="/mis-pedidos" element={<MyOrders />} />
                      <Route path="/carrito" element={<Cart />} />
                      <Route path="/checkout" element={<Checkout />} />
                      <Route path="/como-comprar" element={<ComoComprar />} />
                      <Route path="/armatupc" element={<ArmaTuPc />} />
                      <Route path="*" element={<NotFound />} />
                      <Route path="/mis-favoritos" element={<MyFavorites />} />
                    </Routes>
                  </div>
                </div>
                <Footer />
                <BackToTop />
              </div>
            } />
          </Routes>
        </BrowserRouter>
      </CartProvider>
    </AdminProvider></CustomerProvider>
  )
}

export default App
