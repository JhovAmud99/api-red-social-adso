
import { BrowserRouter, Routes, Route } from "react-router-dom";

import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import HomePage from "./pages/HomePage";
import AmigosPage from "./pages/AmigosPage";
import MensajesPage from "./pages/MensajesPage";
import NotificacionesPage from "./pages/NotificacionesPage";

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<LoginPage />} />
                <Route path="/registro" element={<RegisterPage />} />
                <Route path="/inicio" element={<HomePage />} />
                <Route path="/amigos" element={<AmigosPage />} />
                <Route path="/mensajes" element={<MensajesPage />} />
                <Route path="/notificaciones" element={<NotificacionesPage />}/>
            </Routes>
        </BrowserRouter>
    );
}

export default App;
