
import { useEffect, useState } from "react";
import { useAuth } from "../../ServiceContext/ProviderServiceContext";

export const userProduct = (categoryId = null) => {
    const [products, setProduct] = useState([]);
    const [categories, setCategory] = useState([]);
    const [loading, setLoading] = useState(true);

    const { FetchAll } = useAuth();

    useEffect(() => {
        let isMounted = true;

        const load = async () => {
            setLoading(true);

            try {
                const response = await FetchAll("product");
                const resp = await FetchAll("category");

                const allproducts = response?.data?.nproducts ?? [];
                const allCategory = resp?.data?.categoriesdata ?? [];

                const filtered = categoryId !== null && categoryId !== ""
                    ? allproducts.filter(
                        (p) => Number(p.category_id) === Number(categoryId)
                    )
                    : allproducts;

                if (isMounted) {
                    setProduct(filtered);
                    setCategory(allCategory);
                }
            } catch (error) {
                console.error("Erreur lors du chargement des produits :", error);

                if (isMounted) {
                    setProduct([]);
                    setCategory([]);
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        load();

        return () => {
            isMounted = false;
        };
    }, [categoryId, FetchAll]);

    return {
        loading,
        products,
        categories
    };
};

