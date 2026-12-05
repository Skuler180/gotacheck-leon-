indicarModo();
obtenerPerfil().then(p=>{ if(p && roles[p.rol]) $('acceso-nav').innerHTML='<a class="btn-menu btn-primario" href="dashboard-'+p.rol+'.html">Mi panel</a>'; }).catch(()=>{});
ejecutar($('form-contacto'),async()=>{
    if(!valor('nombre-contacto')||!valor('mensaje-contacto')) throw new Error('Completa todos los campos.');
    await crearContacto({nombre:valor('nombre-contacto'),correo:valor('email-contacto'),mensaje:valor('mensaje-contacto'),fecha:new Date().toISOString()});
    $('form-contacto').reset(); aviso('Mensaje guardado para el administrador.','success');
});
