import { useEffect, useState } from "react";
import { useAuth } from "../../ServiceContext/ProviderServiceContext";
import { DataTableProduct } from "./DataTableProduct";
import { Layout } from "../Layout";

export const ProductList = () => {
const [Product, setProduct] = useState([]);

const { FetchAll } = useAuth();

const getProducts = async () => {
    try {
        const response = await FetchAll("product");
        setProduct(response.data.nproducts);
    } catch (e) {
        console.log(e);
    }
};

useEffect(() => {
    getProducts();
}, []);

return (
    <Layout>
        <div className="container">
            <div className="row">
                <DataTableProduct
                    Datas={Product}
                    refresh={getProducts}
                />
            </div>
        </div>
    </Layout>
);

};
