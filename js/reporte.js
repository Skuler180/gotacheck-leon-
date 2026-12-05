async function iniciarReporte() {
    const perfil=await verificarAcceso(); if (!perfil) return;
    if (perfil.colonia) $('colonia').value=perfil.colonia;
    prepararColonias().catch(errorVisible);
    ejecutar($('form-reporte'),async()=>{
        if (!claveColonia(valor('colonia')) || valor('calle').length<5 || valor('descripcion').length<10) throw new Error('Completa la colonia, calle y descripción.');
        const foto=await fotoBase64($('foto'));
        const id=idNuevo();
        await db('reportes/'+id,'PUT',{folio:'FG-'+id.slice(0,8).toUpperCase(),ciudadano:perfil.uid,colonia:valor('colonia'),calle:valor('calle'),prioridad:valor('tipo'),descripcion:valor('descripcion'),foto,fecha:new Date().toISOString(),estado:'En revisión',tecnico:'',evidencia:'',avance:''});
        sessionStorage.setItem('gota-aviso','Reporte registrado con folio FG-'+id.slice(0,8).toUpperCase());
        location.replace('dashboard-ciudadano.html');
    });
}
iniciarReporte();
