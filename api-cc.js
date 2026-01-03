const express = require('express');
const axios = require('axios');
const app = express();
const port = 3000;

app.get('/consulta', async (req, res) => {
    const documento = req.query.id || '';  // Obtener el parámetro 'id' de la URL
    const tipo = '1';

    if (!documento) {
        return res.json({ error: "No se ha proporcionado un documento" });
    }

    try {
        // Función para consultar la API
        const consultarAPI = async (url, postData, headers) => {
            try {
                const response = await axios.post(url, postData, { headers });
                return response.data;
            } catch (error) {
                return { error: error.message };
            }
        };

        // Encabezados comunes
        const headers = {
            "Host": "si.secap.gob.ec",
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:135.0) Gecko/20100101 Firefox/135.0",
            "Accept": "application/json, text/javascript, */*; q=0.01",
            "Accept-Language": "es-ES,es;q=0.8,en-US;q=0.5,en;q=0.3",
            "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
            "X-Requested-With": "XMLHttpRequest",
            "Origin": "https://nivelacion.secap.gob.ec",
            "Connection": "keep-alive",
            "Referer": "https://nivelacion.secap.gob.ec/sisecap/logeo_web/usuario_nuevo.php",
            "Cookie": "PHPSESSID=anv69gghsad1m1gjs6vda8c3t6",
        };

        // Consultar el primer endpoint
        const url1 = "https://nivelacion.secap.gob.ec/sisecap/logeo_web/json/busca_persona_registro_civil.php";
        const postData1 = `documento=${documento}&tipo=${tipo}`;
        const response1 = await consultarAPI(url1, postData1, headers);

        // Consultar el segundo endpoint
        const url2 = "https://nivelacion.secap.gob.ec/sisecap/logeo_web/json/busca_persona_conadis.php";
        const postData2 = `documento=${documento}&tipo=${tipo}`;
        const response2 = await consultarAPI(url2, postData2, headers);

        // Mapa de estado civil
        const estadoCivilMap = {
            "1": "UNIÓN LIBRE",
            "2": "CASADO/A",
            "3": "VIUDO/A",
            "4": "SEPARADO/A",
            "5": "DIVORCIADO/A",
            "6": "SOLTERO/A",
            "7": "EN UNIÓN DE HECHO",
            "8": "OTRO"
        };

        // Obtener estado civil
        const estadoCivilId = response1.estadoCivilId || "No disponible";
        const estadoCivilNombre = estadoCivilMap[estadoCivilId] || "No disponible";

        // Resultado
        const result = {
            cedula: response1.cedula || "No disponible",
            nombres: response1.nombres || "No disponible",
            apellidos: response1.apellidos || "No disponible",
            fechaNacimiento: response1.fechaNacimiento || "No disponible",
            estadoCivil: estadoCivilNombre,
            sexo: response1.sexo || "No disponible",
            CodigoConadis: response2.CodigoConadis || "No disponible",
            Discapacidad: response2.DeficienciaPredomina || "No disponible"
        };

        // Enviar respuesta JSON
        return res.json(result);

    } catch (error) {
        return res.json({ error: error.message });
    }
});

app.listen(port, () => {
    console.log(`Servidor corriendo en http://localhost:${port}`);
});
