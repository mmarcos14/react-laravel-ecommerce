
import { useMemo, useState } from "react";
import { useCart } from "../../ServiceContext/ProviderCartContext";
import { Link } from "react-router-dom";
import { Layout } from "../Layout";
export const Catalogue2=({ Datas = [], onView, loading ,refresh})=>{

    const safeData = Array.isArray(Datas) ? Datas : [];
  
      const [search, setSearch] = useState("");
      const [perPage, setPerPage] = useState(8);
      const [currentPage, setCurrentPage] = useState(1);
  
      const { AddToCart } = useCart();
  
      const filteredProducts = useMemo(() => {
          const q = search.toLowerCase();
  
          return safeData.filter((item) =>
              [item.name, item.description].some((field) =>
                  String(field ?? "").toLowerCase().includes(q),
              ),
          );
      }, [safeData, search]);
      const totalPages = Math.ceil(filteredProducts.length / perPage);
      const lastIndex = currentPage * perPage;
      const firstIndex = lastIndex - perPage;
      const records = filteredProducts.slice(firstIndex, lastIndex);
    return(
    <Layout>
      <div className="container">
        <div className="row">
          <h2 className="bg-info text-white">toto est a la maison</h2>
        </div>
      </div>
    </Layout>


    )
}