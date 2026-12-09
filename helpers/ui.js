const {expect} = require('@playwright/test');
const {randomUUID} = require('node:crypto');
function requireQA(){
  if(process.env.QA_CONFIRM_TEST_DB !== 'SI') throw new Error('Confirma primero que FisioLife usa una BD QA ficticia: QA_CONFIRM_TEST_DB=SI.');
  if(!process.env.QA_EMAIL || !process.env.QA_PASSWORD) throw new Error('Configura QA_EMAIL y QA_PASSWORD con una cuenta administradora de pruebas.');
}
const field=(p,n)=>p.locator(`form [name="${n}"]`);
const btn=(p,n)=>p.getByRole('button',{name:n,exact:true});
const row=(p,t)=>p.getByRole('row').filter({hasText:t});
const error=(p)=>p.locator('.form-card .alert.error');
const success=(p)=>p.locator('.form-card .alert.success');
const search=(p)=>p.locator('.filters input');
const mark=(type='')=>`QA${type}${randomUUID().replaceAll('-','').slice(0,12)}`;
function date(offset=0){const d=new Date();d.setDate(d.getDate()+offset);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
async function login(p){requireQA();await p.goto('/login');await p.getByLabel('Correo electrónico').fill(process.env.QA_EMAIL);await p.getByLabel('Contraseña').fill(process.env.QA_PASSWORD);await p.getByRole('button',{name:/Iniciar sesión/i}).click();await expect(p).toHaveURL(/\/dashboard(?:[?#].*)?$/);}
async function open(p,path,heading){await p.goto(path);if(heading)await expect(p.getByRole('heading',{name:heading,exact:true})).toBeVisible();}
async function fill(p,values){for(const [key,value] of Object.entries(values))await field(p,key).fill(String(value));}
async function choose(p,n,text,scope='form'){const select=p.locator(`${scope} select[name="${n}"]`);const option=select.locator('option').filter({hasText:text});await expect(option).toHaveCount(1);const value=await option.getAttribute('value') ?? await option.evaluate(o=>o.value);await select.selectOption(value);}
async function save(p,label){await btn(p,label).click();await expect(success(p)).toBeVisible();}
async function remove(p,r,accept=true){const dialog=p.waitForEvent('dialog').then(async d=>{if(accept)await d.accept();else await d.dismiss();});await Promise.all([dialog,r.getByRole('button',{name:'Eliminar',exact:true}).click()]);if(accept){await expect(success(p)).toBeVisible();await expect(p.locator('.table-card .loading')).toHaveCount(0);await expect(r).toHaveCount(0);}else await expect(r).toBeVisible();}
async function filter(p,t){await search(p).fill(t);}
async function patient(p){const id=mark('P');await open(p,'/pacientes','Pacientes');await fill(p,{nombre:id,apellido:'Prueba',email:`${id.toLowerCase()}@example.invalid`,telefono:'70000000',motivo_consulta:'Dato ficticio QA'});await save(p,'Guardar paciente');await expect(row(p,id)).toBeVisible();return id;}
async function specialty(p){const id=mark('E');await open(p,'/especialidades','Especialidades');await fill(p,{nombre:id,descripcion:'Especialidad ficticia QA'});await save(p,'Guardar especialidad');await expect(row(p,id)).toBeVisible();return id;}
async function physio(p){const esp=await specialty(p);const id=mark('F');await open(p,'/fisioterapeutas','Fisioterapeutas');await fill(p,{nombre:id,apellido:'Prueba',especialidad:esp,email:`${id.toLowerCase()}@example.invalid`,telefono:'70000000',horario_atencion:'Lunes 08:00 - 16:00'});await save(p,'Guardar fisioterapeuta');await expect(row(p,id)).toBeVisible();return {id,esp};}
async function appointment(p,provided){const pat=provided?.pat || await patient(p);const prof=provided?.prof || await physio(p);const id=mark('C');await open(p,'/citas','Citas');await choose(p,'paciente_id',pat);await choose(p,'fisioterapeuta_id',prof.id);await fill(p,{fecha:date(14),hora:'10:30',motivo:id,observaciones:'Cita ficticia QA'});await save(p,'Guardar cita');await expect(row(p,id)).toBeVisible();return {id,pat,prof};}
async function treatment(p){const pat=await patient(p);const prof=await physio(p);const id=mark('T');await open(p,'/tratamientos','Tratamientos');await choose(p,'paciente_id',pat);await choose(p,'fisioterapeuta_id',prof.id);await fill(p,{nombre:id,diagnostico:'Simulación QA',objetivo:'Prueba funcional',plan_tratamiento:'Datos ficticios',sesiones_totales:4,fecha_inicio:date()});await save(p,'Guardar tratamiento');await expect(row(p,id)).toBeVisible();return {id,pat,prof};}
async function evolution(p, t, session=1){const id=mark('V');await open(p,'/evoluciones','Evoluciones Clínicas');await choose(p,'tratamiento_id',t.id);await expect(p.getByText('Tratamiento seleccionado',{exact:true})).toBeVisible();await expect(p.locator('.table-card .table-container')).toBeVisible();await fill(p,{numero_sesion:session,fecha:date(),procedimientos:id,observaciones:'Simulación QA',dolor:'3/10',movilidad:'Mejorada',recomendaciones:'Dato ficticio'});await save(p,'Guardar evolución');await expect(row(p,id)).toBeVisible();return id;}
module.exports={requireQA,field,btn,row,error,success,search,mark,date,login,open,fill,choose,save,remove,filter,patient,specialty,physio,appointment,treatment,evolution};
