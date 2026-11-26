import { BrowserRouter, Routes, Route } from "react-router-dom";
import ReactDOM from "react-dom";

import { Home } from "./Pages/Home";
import { Register } from "./Pages/Register";
import { Login } from "./Pages/Login";
import { CategoryList } from "./Pages/Categories/CategoryList";
import { ModalProduct } from "./Pages/Products/ModalProduct";
import { ProductList } from "./Pages/Products/ProductList";
import { NavBar } from "./Pages/NavBar";
import { ProviderCartContext } from "./ServiceContext/ProviderCartContext";
import { CartPage } from "./Pages/CartPage";
import { Checkout } from "./Pages/Checkout";
import { ProviderServiceContext } from "./ServiceContext/ProviderServiceContext";
import { OrdersList } from "./Pages/UserOrders";
import { ProductDetails } from "./Pages/Products/ProductDetails";
import { CategoryProductCatalogue } from "./Pages/Products/CategoryProductCatalogue";
import { Elements } from "@stripe/react-stripe-js";
import { stripePromise } from "./stripe";
import { Tfooter } from "./Pages/Tfooter";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { ProfilUser } from "./Pages/ProfileUser";
import { Catalogue } from "./Pages/Products/Catalogue";

import "../css/app.css";
import { ProductByCategory } from "./Pages/Products/ProductByCategory";
import { Checkout2 } from "./Pages/Checkout2";

export const App = () => {
return ( 
  <BrowserRouter> 
  <ProviderServiceContext>
     <ProviderCartContext> 
      <div className="bg-dangerx">
                    <Routes>
                        <Route path="/" element={<Catalogue />} />
                        <Route path="/register" element={<Register />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/profile/update" element={<ProfilUser />} />
                        <Route path="/category" element={<CategoryList />} />
                        <Route path="/home" element={<Home />} />
                        <Route path="/product" element={<ModalProduct />} />
                        <Route path="/products" element={<ProductList />} />
                        <Route path="/cart" element={<CartPage />} />
                        <Route path="/shops" element={<Catalogue />} />
                        <Route path="/orders" element={<OrdersList />} />
                        <Route path="/product/details/:id" element={<ProductDetails />}/>
                        <Route path="/product_list_by_category/:id" element={<ProductByCategory/>}/>

                        <Route
                            path="/shop"
                            element={<CategoryProductCatalogue />}
                        />
                        <Route
                            path="/checkout"
                            element={
                                <Elements stripe={stripePromise}>
                                    <Checkout />
                                </Elements>
                            }
                        />

                           <Route
                            path="/check"
                            element={
                                <Elements stripe={stripePromise}>
                                    <Checkout2/>
                                </Elements>
                            }
                        />

                      
                    </Routes>
                </div>
            </ProviderCartContext>
        </ProviderServiceContext>

        <ToastContainer />
    </BrowserRouter>
);
};
const root = document.getElementById("app");
if (root) {
ReactDOM.render(<App />, root);
}
