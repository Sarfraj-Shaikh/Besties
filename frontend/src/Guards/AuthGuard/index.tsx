import { useEffect, useState } from "react";
import api from "../../utils/api-handler.util";
import Loading from "../../shared/LazyLoading";
import { Outlet, useNavigate } from "react-router-dom";

const AuthGuard = () => {
    const navigate = useNavigate();

    const [loading, setLoading] = useState(false);
    const [isAuthorized, setIsAuthorized] = useState(false);

    // VERIFY USER SESSION
    useEffect(() => {
        const verifySession = async () => {
            try {
                setLoading(true);

                await api.get("/api/auth/session");
                setIsAuthorized(true);

            } catch (err: unknown) {
                setIsAuthorized(false);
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
    if (isAuthorized) {
        navigate("/app", { replace: true });
    };

    return (<Outlet />)
}

export default AuthGuard;
