const $ = id => document.getElementById(id);
const valor = id => $(id).value.trim();
function escapar(texto) { const div=document.createElement('div'); div.textContent=String(texto??''); return div.innerHTML.replace(/"/g,'&quot;').replace(/'/g,'&#39;'); }
function aviso(texto, tipo='danger') { $('mensaje').className='alert alert-'+tipo; $('mensaje').textContent=texto; }
function errorVisible(error) {
    const mensajes={INVALID_LOGIN_CREDENTIALS:'Correo o contraseña incorrectos.',EMAIL_EXISTS:'El correo ya está registrado.',INVALID_PASSWORD:'Contraseña incorrecta.',EMAIL_NOT_FOUND:'Cuenta no encontrada.',TOO_MANY_ATTEMPTS_TRY_LATER:'Demasiados intentos. Intenta después.'};
    aviso(mensajes[error.message] || error.message || 'No se pudo completar la operación.');
}
function indicarModo() { if ($('modo')) $('modo').textContent=config.modo==='local'?'Modo académico local · usa únicamente datos ficticios.':'Modo conectado · API de Firebase.'; }
function cerrarSesion() { sessionStorage.removeItem('gotacheck-sesion'); location.replace('index.html'); }
async function verificarAcceso() {
    indicarModo();
    if (!sesion()) { location.replace('login.html'); return null; }
    try {
        const perfil=await obtenerPerfil();
        if (!perfil || !roles[perfil.rol]) { cerrarSesion(); return null; }
        if (perfil.rol!==document.body.dataset.rol) { location.replace('dashboard-'+perfil.rol+'.html'); return null; }
        $('privado').classList.remove('d-none'); $('espera').classList.add('d-none');
        if ($('infoUsuario')) $('infoUsuario').textContent=perfil.nombre+(perfil.colonia?' · '+perfil.colonia:'');
        $('salir').addEventListener('click',cerrarSesion);
        return perfil;
    } catch(error) { $('espera').textContent='No se pudo verificar la sesión. Regresa al inicio de sesión.'; $('salir').addEventListener('click',cerrarSesion); return null; }
}
function fechaLocal(fecha=new Date()) { return fecha.getFullYear()+'-'+String(fecha.getMonth()+1).padStart(2,'0')+'-'+String(fecha.getDate()).padStart(2,'0'); }
function lunes(fecha) { const d=new Date(fecha+'T12:00:00'); d.setDate(d.getDate()-(d.getDay()+6)%7); return fechaLocal(d); }
function claveColonia(nombre) { return nombre.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''); }
function claveTandeo() { if (!valor('colonia') || !claveColonia(valor('colonia')) || !valor('semana')) throw new Error('Escribe la colonia y selecciona una fecha.'); return claveColonia(valor('colonia'))+'_'+lunes(valor('semana')); }
async function fotoBase64(input, obligatoria=false) {
    const foto=input.files[0];
    if (!foto) { if(obligatoria) throw new Error('Selecciona una fotografía.'); return ''; }
    if (!['image/jpeg','image/png','image/webp'].includes(foto.type) || foto.size>500*1024) throw new Error('Usa una imagen JPG, PNG o WebP de máximo 500 KB.');
    return new Promise((resolve,reject)=>{ const lector=new FileReader(); lector.onload=()=>resolve(lector.result); lector.onerror=()=>reject(new Error('No se pudo leer la foto.')); lector.readAsDataURL(foto); });
}
async function buscarColonia() {
    const nombre=valor('colonia'); const salida=$('resultados-geo');
    if (nombre.length<3) { salida.textContent='Escribe al menos tres letras de la colonia.'; return; }
    const boton=$('buscar-colonia'); boton.disabled=true; salida.textContent='Consultando mapa...';
    try {
        const clave='gota-geo-'+claveColonia(nombre);
        let datos=JSON.parse(localStorage.getItem(clave)||'null');
        if (!datos) {
            const params=new URLSearchParams({q:nombre+', León, Guanajuato, México',format:'jsonv2',countrycodes:'mx',limit:'5',viewbox:'-101.85,21.37,-101.48,20.97',bounded:'1',addressdetails:'1'});
            datos=await jsonFetch(config.mapaURL+'?'+params);
            localStorage.setItem(clave,JSON.stringify(datos));
        }
        salida.textContent=datos.length?'Selecciona la ubicación que corresponda:':'No se encontraron coincidencias. Puedes escribir la colonia manualmente.';
        datos.forEach(d=>{ const b=document.createElement('button'); b.type='button'; b.className='btn btn-outline-primary d-block mt-2 text-start'; b.textContent=d.display_name; b.onclick=()=>{ $('colonia').value=d.address?.neighbourhood||d.address?.suburb||d.address?.quarter||d.name||nombre; salida.textContent='Ubicación seleccionada: '+d.display_name; }; salida.appendChild(b); });
    } catch(error) { salida.textContent='No se pudo conectar con el mapa. Intenta de nuevo o escribe la colonia manualmente.'; }
    finally { boton.disabled=false; }
}
async function prepararColonias() {
    if (!$('colonias')) return;
    $('buscar-colonia').onclick=buscarColonia;
    const datos=await db('tandeos');
    const nombres=[...new Set(Object.values(datos||{}).map(d=>d.colonia))];
    $('colonias').innerHTML=nombres.map(n=>'<option value="'+escapar(n)+'"></option>').join('');
}
function ejecutar(form, accion) {
    form.addEventListener('submit', async e=>{
        e.preventDefault(); const boton=form.querySelector('[type="submit"]'); boton.disabled=true;
        try { await accion(); } catch(error) { errorVisible(error); } finally { boton.disabled=false; }
    });
}
