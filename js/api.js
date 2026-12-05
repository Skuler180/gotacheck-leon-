// Acceso a datos: fetch para Firebase REST, localStorage para la práctica.
const roles = {ciudadano:'Ciudadano', tecnico:'Técnico Campo', supervisor:'Supervisor Zona', admin:'Administrador'};
const prefijo = 'gotacheck-v1-';
function leerLocal(clave) { return JSON.parse(localStorage.getItem(prefijo + clave) || '{}'); }
function guardarLocal(clave, datos) { localStorage.setItem(prefijo + clave, JSON.stringify(datos)); }
function idNuevo() { return crypto.randomUUID(); }
function sesion() { return JSON.parse(sessionStorage.getItem('gotacheck-sesion') || 'null'); }
function guardarSesion(datos) { sessionStorage.setItem('gotacheck-sesion', JSON.stringify(datos)); }
function inicializarLocal() {
    if (localStorage.getItem(prefijo + 'usuarios')) return;
    // Cuentas ficticias únicamente para la evaluación; no son cuentas de SAPAL.
    const usuarios = {};
    for (const rol in roles) usuarios[rol] = {nombre:roles[rol] + ' de prueba', correo:rol+'@gotacheck.test', rol, colonia:''};
    guardarLocal('usuarios', usuarios);
    guardarLocal('claves', {ciudadano:'GotaCiudadano26!', tecnico:'GotaTecnico26!', supervisor:'GotaSupervisor26!', admin:'GotaAdmin26!'});
}
async function jsonFetch(url, opciones = {}) {
    const res = await fetch(url, {...opciones, signal:AbortSignal.timeout(15000)});
    const datos = await res.json();
    if (!res.ok) throw new Error(datos.error?.message || datos.error || 'Error del servidor ('+res.status+')');
    return datos;
}
async function authApi(accion, datos) {
    if (!config.apiKey || !config.databaseURL) throw new Error('Configura Firebase siguiendo docs/API.md.');
    return jsonFetch('https://identitytoolkit.googleapis.com/v1/accounts:'+accion+'?key='+encodeURIComponent(config.apiKey), {
        method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(datos)
    });
}
async function tokenActivo() {
    const s = sesion();
    if (!s || s.modo !== config.modo) throw new Error('Inicia sesión.');
    if (Date.now() < s.expira) return s.token;
    const datos = await jsonFetch('https://securetoken.googleapis.com/v1/token?key='+encodeURIComponent(config.apiKey), {
        method:'POST', headers:{'Content-Type':'application/x-www-form-urlencoded'},
        body:new URLSearchParams({grant_type:'refresh_token',refresh_token:s.refresh})
    });
    s.token=datos.id_token; s.refresh=datos.refresh_token; s.expira=Date.now()+Number(datos.expires_in)*1000-60000;
    guardarSesion(s); return s.token;
}
async function db(ruta, metodo='GET', datos, consulta={}) {
    if (config.modo === 'firebase') {
        const token = await tokenActivo();
        const params = new URLSearchParams({auth:token, ...consulta});
        return jsonFetch(config.databaseURL.replace(/\/$/,'')+'/'+ruta+'.json?'+params, {
            method:metodo, headers:{'Content-Type':'application/json'}, body:datos===undefined?undefined:JSON.stringify(datos)
        });
    }
    inicializarLocal();
    const [coleccion,id] = ruta.split('/');
    const base = leerLocal(coleccion);
    if (metodo==='GET') {
        if (id) return base[id] || null;
        if (consulta.orderBy) return Object.fromEntries(Object.entries(base).filter(([k,v]) => v[JSON.parse(consulta.orderBy)] === JSON.parse(consulta.equalTo)));
        return base;
    }
    if (!id) throw new Error('Falta identificador.');
    base[id] = metodo==='PATCH' ? {...base[id],...datos} : datos;
    guardarLocal(coleccion,base);
    return base[id];
}
function guardarAuth(data) {
    guardarSesion({uid:data.localId, token:data.idToken, refresh:data.refreshToken, expira:Date.now()+Number(data.expiresIn)*1000-60000, modo:config.modo});
}
async function iniciarSesion(correo, clave, rol) {
    sessionStorage.removeItem('gotacheck-sesion');
    try {
        if (config.modo==='firebase') guardarAuth(await authApi('signInWithPassword',{email:correo,password:clave,returnSecureToken:true}));
        else {
            inicializarLocal();
            const u=Object.entries(leerLocal('usuarios')).find(([id,u])=>u.correo.toLowerCase()===correo && leerLocal('claves')[id]===clave);
            if (!u) throw new Error('Correo o contraseña incorrectos.');
            guardarSesion({uid:u[0],modo:config.modo});
        }
        const perfil=await db('usuarios/'+sesion().uid);
        if (!perfil || perfil.rol!==rol) throw new Error('Las credenciales no corresponden al perfil seleccionado.');
        return perfil;
    } catch(error) { sessionStorage.removeItem('gotacheck-sesion'); throw error; }
}
async function registrarUsuario(nombre, correo, clave, colonia) {
    if (config.modo==='firebase') {
        guardarAuth(await authApi('signUp',{email:correo,password:clave,returnSecureToken:true}));
    } else {
        inicializarLocal();
        if (Object.values(leerLocal('usuarios')).some(u=>u.correo.toLowerCase()===correo)) throw new Error('El correo ya está registrado.');
        const uid=idNuevo(), claves=leerLocal('claves'); claves[uid]=clave; guardarLocal('claves',claves);
        guardarSesion({uid,modo:config.modo});
    }
    try { await db('usuarios/'+sesion().uid,'PUT',{nombre,correo,rol:'ciudadano',colonia}); }
    finally { sessionStorage.removeItem('gotacheck-sesion'); }
}
async function obtenerPerfil() {
    const s=sesion(); if (!s || s.modo!==config.modo) return null;
    const perfil=await db('usuarios/'+s.uid);
    return perfil ? {...perfil,uid:s.uid} : null;
}
async function crearContacto(datos) {
    if (config.modo==='firebase') {
        // El formulario público solo puede crear mensajes; no puede leerlos.
        return jsonFetch(config.databaseURL.replace(/\/$/,'')+'/contactos/'+idNuevo()+'.json', {method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(datos)});
    }
    return db('contactos/'+idNuevo(),'PUT',datos);
}
