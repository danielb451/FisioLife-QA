const {test,expect}=require('@playwright/test');const u=require('../helpers/ui');
test.beforeEach(async({page})=>u.login(page));
test('CP-049 @read - Rechazar tratamiento incompleto',async({page})=>{await u.open(page,'/tratamientos','Tratamientos');await u.btn(page,'Guardar tratamiento').click();await expect(u.error(page)).toContainText(/paciente, fisioterapeuta y nombre del tratamiento son obligatorios/i);});
test('CP-050 @read - Sesiones realizadas de solo lectura',async({page})=>{await u.open(page,'/tratamientos','Tratamientos');await expect(u.field(page,'sesiones_realizadas')).not.toBeEditable();});
test('CP-051 @write - Crear tratamiento de cuatro sesiones',async({page})=>{const t=await u.treatment(page);await page.reload();await u.filter(page,t.pat);await expect(u.row(page,t.id)).toContainText(/0\s*\/\s*4/);await expect(u.row(page,t.id)).toContainText('0%');});
test('CP-052 @write - Cambiar estado de tratamiento',async({page})=>{const t=await u.treatment(page);await u.row(page,t.id).getByRole('button',{name:'Editar'}).click();await u.field(page,'estado').selectOption('En tratamiento');await u.save(page,'Actualizar tratamiento');await expect(u.row(page,t.id)).toContainText('En tratamiento');});
test('CP-053 @write - Eliminar tratamiento sin evoluciones',async({page})=>{const t=await u.treatment(page);await u.remove(page,u.row(page,t.id));});
