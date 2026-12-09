const {test,expect}=require('@playwright/test');const u=require('../helpers/ui');
test.beforeEach(async({page})=>u.login(page));
test('CP-034 @read - Especialidad sin nombre rechazada',async({page})=>{await u.open(page,'/especialidades','Especialidades');await u.btn(page,'Guardar especialidad').click();await expect(u.error(page)).toContainText(/nombre|obligatorio/i);});
test('CP-035 @write - Registrar y buscar especialidad',async({page})=>{const id=await u.specialty(page);await u.filter(page,id);await expect(u.row(page,id)).toContainText('Especialidad ficticia QA');});
test('CP-036 @write - Editar descripción de especialidad',async({page})=>{const id=await u.specialty(page);await u.row(page,id).getByRole('button',{name:'Editar'}).click();await u.fill(page,{descripcion:'Descripción modificada QA'});await u.save(page,'Actualizar especialidad');await page.reload();await u.filter(page,id);await expect(u.row(page,id)).toContainText('Descripción modificada QA');});
test('CP-037 @write - Eliminar especialidad ficticia sin dependencias',async({page})=>{const id=await u.specialty(page);await u.remove(page,u.row(page,id));});
