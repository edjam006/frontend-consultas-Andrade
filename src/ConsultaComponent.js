import React, { useState } from 'react';
import axios from 'axios';
import './App.css'; // Importamos los estilos

const ConsultaComponent = () => {
    // 1. ESTADOS: Para guardar lo que escribe el usuario
    const [formData, setFormData] = useState({
        ruc: '',
        cedula: '',
        correo: '',
        placa: ''
    });

    const [resultado, setResultado] = useState(null); // Aquí guardamos la respuesta de Java
    const [loading, setLoading] = useState(false);    // Para mostrar "Cargando..."
    const [error, setError] = useState(null);         // Para mostrar errores

    // Maneja los cambios en los inputs
    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    // 2. LÓGICA: Conexión con el Backend Spring Boot
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setResultado(null);

        try {
            // URL de tu Backend (Asegúrate que coincida con tu Controller de Java)
            const url = `http://localhost:8080/api/v1/consultas`;

            // Hacemos la petición GET enviando los parámetros
            const response = await axios.get(url, {
                params: {
                    ruc: formData.ruc,
                    cedula: formData.cedula,
                    correo: formData.correo,
                    placa: formData.placa
                }
            });

            // Si todo sale bien, guardamos los datos
            setResultado(response.data);

        } catch (err) {
            console.error(err);
            setError("No se pudo obtener la información. Verifique los datos o intente más tarde.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container">
            <h1>Consulta Integral (SRI - ANT)</h1>

            {/* --- FORMULARIO --- */}
            <div className="form-group">
                <form onSubmit={handleSubmit}>
                    <label>Correo Electrónico:</label>
                    <input type="email" name="correo" required onChange={handleChange} placeholder="ejemplo@udla.edu.ec"/>

                    <label>RUC (Persona Natural):</label>
                    <input type="text" name="ruc" required onChange={handleChange} placeholder="Ej: 1712345678001" maxLength="13"/>

                    <label>Cédula:</label>
                    <input type="text" name="cedula" required onChange={handleChange} placeholder="Ej: 1712345678" maxLength="10"/>

                    <label>Placa Vehicular:</label>
                    <input type="text" name="placa" onChange={handleChange} placeholder="Ej: PBA1234 (Opcional)"/>

                    <button type="submit" disabled={loading}>
                        {loading ? 'Consultando sistemas externos...' : 'Consultar'}
                    </button>
                </form>
            </div>

            {/* --- MENSAJE DE ERROR --- */}
            {error && <div className="invalid">{error}</div>}

            {/* --- RESULTADOS --- */}
            {resultado && (
                <div className="result-grid">

                    {/* Tarjeta 1: SRI Contribuyente */}
                    <div className="card">
                        <h3>🏢 Datos SRI</h3>
                        {resultado.datosContribuyente ? (
                            <div>
                                <p><strong>Razón Social:</strong> {resultado.datosContribuyente.razonSocial || "N/A"}</p>
                                <p><strong>Nombre Comercial:</strong> {resultado.datosContribuyente.nombreComercial || "N/A"}</p>
                                <p><strong>Estado:</strong> {resultado.datosContribuyente.estado}</p>
                                <p className="valid">✅ Contribuyente Validado</p>
                            </div>
                        ) : (
                            <p className="invalid">No se encontró información del contribuyente</p>
                        )}
                    </div>

                    {/* Tarjeta 2: SRI Vehículo */}
                    <div className="card">
                        <h3>🚗 Datos Vehículo</h3>
                        {resultado.datosVehiculo ? (
                            <div>
                                <p><strong>Marca:</strong> {resultado.datosVehiculo.marca}</p>
                                <p><strong>Modelo:</strong> {resultado.datosVehiculo.modelo}</p>
                                <p><strong>Placa:</strong> {resultado.datosVehiculo.placa}</p>
                            </div>
                        ) : (
                            <p>No se encontraron datos del vehículo o no ingresó placa.</p>
                        )}
                    </div>

                    {/* Tarjeta 3: ANT Licencia (La parte de caché) */}
                    <div className="card">
                        <h3>🪪 Licencia y Puntos (ANT)</h3>
                        {resultado.datosLicencia ? (
                            <div>
                                <p><strong>Cédula:</strong> {resultado.datosLicencia.cedula}</p>
                                <p style={{fontSize: '24px'}}><strong>Puntos:</strong> {resultado.datosLicencia.puntos} / 30</p>

                                {/* Aquí mostramos si vino de caché o en vivo */}
                                {resultado.datosLicencia.mensaje && (
                                    <p className="cache-msg">ℹ️ {resultado.datosLicencia.mensaje}</p>
                                )}
                            </div>
                        ) : (
                            <p className="invalid">Sistema ANT no disponible.</p>
                        )}
                    </div>

                </div>
            )}
        </div>
    );
};

export default ConsultaComponent;