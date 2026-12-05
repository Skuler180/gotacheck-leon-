let perfil, reportes=[], tecnicos={}, usuarios={};
const estados=['En revisión','Asignado','En reparación','Reparado'];
function filtroIgual(campo,uid) { return {orderBy:JSON.stringify(campo),equalTo:JSON.stringify(uid)}; }
function fechaVista(fecha) { return new Date(fecha).toLocaleString('es-MX'); }
function badge(estado) { return '<span class="badge '+(estado==='Reparado'?'badge-resuelto':estado==='En revisión'?'badge-pendiente':'badge-proceso')+'">'+escapar(estado)+'</span>'; }
function boton(texto,accion,id) { return '<button class="btn-menu btn-outline" type="button" data-accion="'+accion+'" data-id="'+escapar(id)+'">'+texto+'</button>'; }
async function cargarReportes() {
    let consulta={};
    if (perfil.rol==='ciudadano') consulta=filtroIgual('ciudadano',perfil.uid);
    if (perfil.rol==='tecnico') consulta=filtroIgual('tecnico',perfil.uid);
    if (perfil.rol==='supervisor') tecnicos=await db('usuarios','GET',undefined,filtroIgual('rol','tecnico'))||{};
    reportes=Object.entries(await db('reportes','GET',undefined,consulta)||{}).map(([id,r])=>({...r,id})).sort((a,b)=>b.fecha.localeCompare(a.fecha));
    mostrarReportes();
    if ($('orden')) $('orden').innerHTML='<option value="">Selecciona una orden</option>'+reportes.filter(r=>r.estado==='En reparación').map(r=>'<option value="'+escapar(r.id)+'">'+escapar(r.folio+' · '+r.colonia)+'</option>').join('');
}
function mostrarReportes() {
    const texto=valor('buscar').toLowerCase(), filtro=valor('filtro');
    const datos=reportes.filter(r=>(r.folio+' '+r.colonia+' '+r.calle).toLowerCase().includes(texto)&&(!filtro||r.estado===filtro));
    $('filas').innerHTML=datos.map(r=>{
        const detalle=boton('Ver detalle','detalle',r.id);
        let celdas=[escapar(r.folio),escapar(r.calle+' · '+r.colonia)];
        if(perfil.rol==='supervisor') {
            let asignacion=escapar(tecnicos[r.tecnico]?.nombre||r.tecnico||'Sin asignar');
            let accion=detalle;
            if (['En revisión','Asignado'].includes(r.estado)) {
                asignacion='<select class="form-select" aria-label="Técnico para '+escapar(r.folio)+'" id="tecnico-'+escapar(r.id)+'"><option value="">Selecciona técnico</option>'+Object.entries(tecnicos).map(([id,u])=>'<option value="'+escapar(id)+'" '+(id===r.tecnico?'selected':'')+'>'+escapar(u.nombre)+'</option>').join('')+'</select>';
                accion+=boton('Asignar','asignar',r.id);
            }
            celdas.push(asignacion,badge(r.estado),accion);
        } else if(perfil.rol==='tecnico') {
            const accion=r.estado==='Asignado'?boton('Iniciar reparación','iniciar',r.id):r.estado==='En reparación'?boton('Finalizar y subir evidencia','finalizar',r.id):'';
            celdas.push(escapar(r.prioridad),badge(r.estado),detalle+accion);
        } else celdas.push(escapar(fechaVista(r.fecha)),badge(r.estado),detalle);
        return '<tr>'+celdas.map(c=>'<td>'+c+'</td>').join('')+'</tr>';
    }).join('')||'<tr><td colspan="5">No hay reportes que coincidan.</td></tr>';
}
function verDetalle(r) {
    $('contenido-detalle').innerHTML='<p><strong>'+escapar(r.folio)+'</strong> · '+badge(r.estado)+'</p><p><strong>Ubicación:</strong> '+escapar(r.calle+', '+r.colonia)+'</p><p><strong>Prioridad:</strong> '+escapar(r.prioridad)+'</p><p><strong>Descripción:</strong> '+escapar(r.descripcion)+'</p><p><strong>Fecha:</strong> '+escapar(fechaVista(r.fecha))+'</p><p><strong>Avance:</strong> '+escapar(r.avance||'Sin avance registrado')+'</p>';
    for(const [titulo,imagen] of [['Foto de la fuga',r.foto],['Evidencia de reparación',r.evidencia]]) {
        if(imagen && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(imagen)) $('contenido-detalle').insertAdjacentHTML('beforeend','<p>'+titulo+'</p><img class="img-fluid foto-detalle mb-3" alt="'+titulo+'" src="'+imagen+'">');
    }
    bootstrap.Modal.getOrCreateInstance($('detalle')).show();
}
async function accionReporte(e) {
    const b=e.target.closest('[data-accion]'); if(!b) return;
    const r=reportes.find(r=>r.id===b.dataset.id); if(!r) return;
    b.disabled=true;
    try {
        if(b.dataset.accion==='detalle') verDetalle(r);
        if(b.dataset.accion==='asignar') {
            const tecnico=valor('tecnico-'+r.id); if(!tecnico||!tecnicos[tecnico]) throw new Error('Selecciona un técnico.');
            if(confirm('¿Asignar el reporte a '+tecnicos[tecnico].nombre+'?')) { await db('reportes/'+r.id,'PATCH',{tecnico,estado:'Asignado'}); await cargarReportes(); aviso('Reporte asignado.','success'); }
        }
        if(b.dataset.accion==='iniciar') { if(confirm('¿Iniciar reparación?')) { await db('reportes/'+r.id,'PATCH',{estado:'En reparación'}); await cargarReportes(); aviso('Reparación iniciada.','success'); } }
        if(b.dataset.accion==='finalizar') { $('orden').value=r.id; $('foto').focus(); }
    } catch(error) { errorVisible(error); } finally { b.disabled=false; }
}
async function consultarTandeo() {
    const dato=await db('tandeos/'+claveTandeo());
    if(perfil.rol==='supervisor') {
        for(let i=0;i<7;i++) $('dia-'+i).checked=Boolean(dato?.dias?.includes(i));
        $('nota').value=dato?.nota||'';
        aviso(dato?'Programación cargada.':'No existe programación para esta semana. Puedes crearla.','info');
        return;
    }
    $('titulo-tandeo').textContent=valor('colonia')+' · semana del '+lunes(valor('semana'));
    $('dias').innerHTML=['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'].map((d,i)=>'<div class="dia-box '+(dato?.dias?.includes(i)?'activo':'')+'">'+d+'<span class="estado">'+(!dato?'Sin datos':dato.dias?.includes(i)?'Con servicio':'Sin servicio')+'</span></div>').join('');
    $('nota-tandeo').textContent=dato?'Programación registrada por GotaCheck. '+(dato.nota||''):'No existe programación registrada. No significa que haya o no haya agua.';
}
async function cargarUsuarios() { usuarios=await db('usuarios')||{}; mostrarUsuarios(); }
function mostrarUsuarios() {
    const q=valor('buscar-usuarios').toLowerCase();
    $('usuarios').innerHTML=Object.entries(usuarios).filter(([id,u])=>(u.nombre+' '+u.correo+' '+roles[u.rol]).toLowerCase().includes(q)).map(([id,u])=>'<tr><td>'+escapar(u.nombre)+'</td><td>'+escapar(u.correo)+'</td><td><select class="form-select" id="rol-'+escapar(id)+'" aria-label="Rol de '+escapar(u.nombre)+'" '+(id===perfil.uid?'disabled':'')+'>'+Object.entries(roles).map(([r,n])=>'<option value="'+r+'" '+(u.rol===r?'selected':'')+'>'+n+'</option>').join('')+'</select></td><td>'+(id===perfil.uid?'Cuenta actual':boton('Guardar rol','rol',id))+'</td></tr>').join('')||'<tr><td colspan="4">No hay usuarios.</td></tr>';
}
async function iniciarPanel() {
    perfil=await verificarAcceso(); if(!perfil) return;
    const mensaje=sessionStorage.getItem('gota-aviso'); if(mensaje){aviso(mensaje,'success');sessionStorage.removeItem('gota-aviso');}
    $('buscar').oninput=mostrarReportes; $('filtro').onchange=mostrarReportes;
    $('actualizar').onclick=()=>cargarReportes().catch(errorVisible); $('filas').onclick=accionReporte;
    if($('semana')) {
        $('semana').value=fechaLocal(); $('colonia').value=perfil.colonia||'';
        prepararColonias().catch(errorVisible); $('consultar').onclick=()=>consultarTandeo().catch(errorVisible);
    }
    if($('form-tandeo')) ejecutar($('form-tandeo'),async()=>{
        const clave=claveTandeo(), dias=[]; for(let i=0;i<7;i++) if($('dia-'+i).checked) dias.push(i);
        if(!confirm('¿Guardar la programación de esta colonia y semana?')) return;
        await db('tandeos/'+clave,'PUT',{colonia:valor('colonia'),semana:lunes(valor('semana')),dias,nota:valor('nota'),actualizado:new Date().toISOString(),supervisor:perfil.uid});
        aviso('Programación actualizada.','success'); await prepararColonias();
    });
    if($('form-evidencia')) ejecutar($('form-evidencia'),async()=>{
        const r=reportes.find(r=>r.id===valor('orden')&&r.estado==='En reparación');
        if(!r) throw new Error('Selecciona una orden en reparación.');
        const evidencia=await fotoBase64($('foto'),true); if(valor('avance').length<5) throw new Error('Describe el trabajo realizado.');
        if(!confirm('¿Finalizar esta reparación?')) return;
        await db('reportes/'+r.id,'PATCH',{estado:'Reparado',evidencia,avance:valor('avance')});
        $('form-evidencia').reset(); await cargarReportes(); aviso('Reparación concluida y evidencia guardada.','success');
    });
    if($('usuarios')) {
        $('buscar-usuarios').oninput=mostrarUsuarios; $('actualizar-usuarios').onclick=()=>cargarUsuarios().catch(errorVisible);
        $('usuarios').onclick=async e=>{const b=e.target.closest('[data-accion="rol"]');if(!b)return; const id=b.dataset.id, rol=valor('rol-'+id); if(id===perfil.uid||!roles[rol])return;
            try{if(confirm('¿Cambiar rol a '+roles[rol]+'?')) {await db('usuarios/'+id,'PATCH',{rol}); await cargarUsuarios(); aviso('Rol actualizado.','success');}}catch(error){errorVisible(error);}};
        try { await cargarUsuarios(); const contactos=await db('contactos')||{}; $('contactos').innerHTML=Object.values(contactos).map(c=>'<article class="border rounded p-3 mb-2"><h3 class="h6">'+escapar(c.nombre)+' · '+escapar(c.correo)+'</h3><p>'+escapar(c.mensaje)+'</p><p class="small">'+escapar(fechaVista(c.fecha))+'</p></article>').join('')||'<p>No hay mensajes.</p>'; } catch(error){errorVisible(error);}
    }
    try{await cargarReportes();if(perfil.rol==='ciudadano'&&valor('colonia'))await consultarTandeo();}catch(error){errorVisible(error);}
}
iniciarPanel();
