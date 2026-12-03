import { useEffect, useState } from "react";
import api from "../../utils/api-handler.util";
import Loading from "../../shared/LazyLoading";
import { Outlet, useNavigate } from "react-router-dom";

const ProtectedPages = () => {
    const navigate = useNavigate();

    const [loading, setLoading] = useState(false);
    const [isAuthorized, setIsAuthorized] = useState(false);

    // VERIFY USER SESSION
    useEffect(() => {
        const verifySession = async () => {
            try {
                setLoading(true);

                const { data } = await api.get("/api/auth/session");
                console.log(data);
                localStorage.setItem("user", JSON.stringify(data.user));
                setIsAuthorized(true);

            } catch (err: unknown) {
                setIsAuthorized(false);
                localStorage.setItem("user", JSON.stringify(null));
            } finally {
                setLoading(false);
            }
        };

        verifySession();
    }, []);

    // LOADING
    if (loading) {
        return (
            <Loading fullScreen message="Verifying..." />
        )
    };

    // IF USER NOT LOGIN
    if (!isAuthorized) {
        navigate("/login", { replace: true });
    };

    return (<Outlet />)
}

export default ProtectedPages;
