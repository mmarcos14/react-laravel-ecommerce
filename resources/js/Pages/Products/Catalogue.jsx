import { useEffect, useState } from "react";
import { useAuth } from "../../ServiceContext/ProviderServiceContext";
import { DataCatalogue } from "./DataCatalogue";
import { Catalogue2 } from "./Catalogue2";
import { Layout } from "../Layout";

export const Catalogue = () => {
    const [Product, setProduct] = useState([]);
    const [loading, setLoading] = useState(true);

    const { FetchAll } = useAuth();

    const getProducts = async () => {
        try {
            setLoading(true);

            const response = await FetchAll("product");
            setProduct(response.data.nproducts);
        } catch (e) {
            console.log(e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        getProducts();
    }, []);

    return (
    <Layout>
        <DataCatalogue Datas={Product} loading={loading}/>
    </Layout>
    );
};
