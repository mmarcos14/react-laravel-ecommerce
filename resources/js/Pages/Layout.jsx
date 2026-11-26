import { NavBar } from "./NavBar";
import { Tfooter } from "./Tfooter";

export const Layout = ({ children }) => {
    return (
        <div className="body-wrapper">
            <NavBar />

            <main className="page-content">
                {children}
            </main>

            <Tfooter />
        </div>
    );
};