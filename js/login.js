indicarModo();
let rolElegido='ciudadano';
if (location.hash==='#registro') location.replace('registro.html');
document.querySelectorAll('[data-perfil]').forEach(b=>b.addEventListener('click',()=>{
    rolElegido=b.dataset.perfil;
    document.querySelectorAll('[data-perfil]').forEach(c=>{c.classList.toggle('selected',c===b);c.setAttribute('aria-pressed',String(c===b));});
}));
if ($('form-login')) {
    $('login-correo').value=localStorage.getItem('gota-correo')||'';
    $('recordar').checked=Boolean($('login-correo').value);
    if (sessionStorage.getItem('gota-registro')) { aviso('Cuenta registrada. Inicia sesión como ciudadano.','success'); sessionStorage.removeItem('gota-registro'); }
    ejecutar($('form-login'),async()=>{
        const correo=valor('login-correo').toLowerCase();
        await iniciarSesion(correo,$('login-password').value,rolElegido);
        if ($('recordar').checked) localStorage.setItem('gota-correo',correo); else localStorage.removeItem('gota-correo');
        location.replace('dashboard-'+rolElegido+'.html');
    });
    $('recuperar').onclick=async()=>{
        if (!$('login-correo').checkValidity()) { $('login-correo').reportValidity(); return; }
        if(config.modo==='local') { aviso('La recuperación por correo está disponible únicamente con Firebase. Consulta al administrador de la práctica.','info'); return; }
        try { await authApi('sendOobCode',{requestType:'PASSWORD_RESET',email:valor('login-correo')}); aviso('Si existe la cuenta, revisa tu correo para recuperar el acceso.','success'); } catch(e) { errorVisible(e); }
    };
}
if ($('form-registro')) ejecutar($('form-registro'),async()=>{
    if ($('reg-password').value!==$('reg-confirmar').value) throw new Error('Las contraseñas no coinciden.');
    if (valor('reg-nombre').length<3) throw new Error('Escribe tu nombre completo.');
    await registrarUsuario(valor('reg-nombre'),valor('reg-correo').toLowerCase(),$('reg-password').value,valor('reg-colonia'));
    sessionStorage.setItem('gota-registro','1'); location.replace('login.html');
});
