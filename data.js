export const sourceDate = '4 de diciembre de 2026';
const commercialDate = '4 de diciembre de 2026';
const publicPrice = (seller, url) => ({seller, url, date: commercialDate});
export const nasa = 'https://power.larc.nasa.gov/api/temporal/climatology/point?parameters=ALLSKY_SFC_SW_DWN&community=RE&longitude=-107.39&latitude=24.81&format=JSON';
export const guide = 'https://betaweb.syscom.mx/blog/guia-de-compatibilidad-de-componentes-para-sistemas-solares-hibridos-huawei-growatt-hoymiles-y-sol-ark';
export const solArkMpptGuide = 'https://sol-ark.com/wp-content/uploads/prod-doc/15K_QuickStart_MA-00060_Rev5_7July2026.pdf#page=50';
export const solArkBatteryGuide = 'https://www.sol-ark.com/wp-content/uploads/2024/06/SK140-0026-006-LV_Battery_Integration_8May2025.pdf#page=35';
const sys = id => id ? `https://www.syscom.mx/products/${id}` : 'https://www.syscom.mx/categories/66416';
export const panels = [
  {name:'Leapton bifacial',model:'LP210*210M66NB730W', w:730, pack:34, price:80362.30, individual:3540.88/1.16, priceSource:publicPrice('TODOSEG','https://www.todoseg.com/productos/LP210%2A210M66NB730W'), voc:49.4, vmp:41.41, isc:18.74, imp:17.63, ev:23.5, bv:-.25, bm:null, bp:-.30, bi:.046, length:2.384,width:1.303,weight:37.5, tech:'N-Type TOPCon, doble vidrio', warranty:'15 años producto / 30 potencia', url:sys(247256), pallet:sys(261478), sheet:'https://ftp3.syscom.mx/usuarios/ftp/2025/12/16/a2f0e/LP210-M-66-NB%20700-730W.pdf', verified:'Ficha de fabricante revisada. Coeficiente de Vmp pendiente.'},
  {name:'LONGi Hi-MO X10 Light Design',model:'LR760HVHL540M',w:540,pack:36,price:90169.52,voc:44.88,vmp:37.11,isc:15.25,imp:14.55,bv:-.2,length:1.990,width:1.134,weight:16.3,tech:'HPBC 2.0',url:'https://www.syscom.mx/products?query=LR760HVHL540M',sheet:'https://www.longi.com/mx/products/modules/hi-mo-x10-guardian-light-design/'},
  {name:'Leapton L-TOPCon bifacial',model:'LP182*210M66QNB660W',w:660,pack:37,price:88422.44,voc:50.64,vmp:42.86,isc:16.10,imp:15.40,ev:24.43,bv:-.24,length:2.382,width:1.134,weight:32.2,tech:'L-TOPCon',url:sys(254512),sheet:'https://ftp3.syscom.mx/usuarios/ftp/2026/05/28/1858/LP182x210-M-66Q-NB_660WSilver_frame__1_.pdf'},
  {name:'LONGi Hi-MO X10 Explorer',model:'LR772HVH645M',w:645,pack:36,price:82709.37,voc:53.8,vmp:44.46,isc:15.21,imp:14.51,ev:23.9,bv:-.2,length:2.382,width:1.134,weight:28.5,tech:'HPBC 2.0',url:sys(237575),sheet:'https://ftp3.syscom.mx/usuarios/ftp/2026/09/09/1858/LR7-72HVH_630-650M_30-30_15-Explorer_V1.0-_EN_-_Draft__1_.pdf'},
  {name:'LONGi Hi-MO X10 Antidust',model:'LR772HVHF645M',w:645,pack:35,price:80333.18,voc:53.8,vmp:44.46,isc:15.21,imp:14.51,ev:23.9,bv:-.2,length:2.382,width:1.134,weight:28.5,tech:'HPBC',warranty:'15 años producto / 30 potencia',url:sys(241998),sheet:'https://ftp3.syscom.mx/usuarios/ftp/2026/11/26/1858/LR772HVHF645M_Guardian_Antidust__2_.pdf'},
  {name:'Leapton bifacial',model:'LP182*210M66NB620WBLK',w:620,pack:37,price:76037.30,voc:49.55,vmp:41.06,isc:15.93,imp:15.10,ev:22.95,bv:-.25,length:2.382,width:1.134,weight:31,tech:'TOPCon',url:sys(254579),pallet:sys(261271),sheet:'https://ftp3.syscom.mx/usuarios/ftp/2026/09/09/1858/LP182x210-M-66-NB-620WBLK__1_.pdf',verified:'Voc de 49.55 V en la tabla STC del fabricante; el título comercial publica 49.75 V. Confirmar revisión del producto antes de adquirir.'},
  {name:'Leapton bifacial 630 W',model:'LP182*210M66NB630W',w:630,pack:37,price:null,voc:49.95,vmp:41.46,isc:16.05,imp:15.20,ev:23.32,bv:-.25,length:2.382,width:1.134,weight:32.1,tech:'TOPCon con marco de fibra',url:sys(254514),sheet:'https://ftp3.syscom.mx/usuarios/ftp/2026/05/28/1858/LP182x210-M-66-NB_630W_fiberglass_frame_.pdf'}
];
export const inverters = [
  {name:'Sol-Ark 15K2P',model:'15K2P',ac:15,dc:19.5,maxV:500,minM:175,maxM:425,start:125,maxI:26,maxSC:34,mppt:3,inputs:2,per:6.5,bMin:43,bMax:63,bAmps:275,grid:'120/240 V fase dividida o 120/208 V, 60 Hz según instalación',eff:97.5,price:180875.92,priceSource:publicPrice('Telemática y Controles','https://www.telematicaycontroles.com/producto.php?id=232281&moneda=MXN'),url:sys(232281),sheet:'https://sol-ark.com/product-document-library/'},
  {name:'Sol-Ark 12K2P',model:'12K2P',ac:9,dc:13,maxV:500,minM:175,maxM:425,start:125,maxI:20,maxSC:null,mppt:2,inputs:2,per:null,bMin:43,bMax:63,bAmps:185,grid:'120/240 V, 120/208 V o 220 V; 50/60 Hz',eff:97.5,price:null,url:sys(232269),sheet:'https://ftp3.syscom.mx/usuarios/ftp/2024/07/15/85c4d/DATASHEET%2012K2P.pdf'}
];
export const batteries = [
  {name:'Pytes V5 LiFePO₄',model:'V5BATTERY',v:51.2,ah:100,current:100,parallel:3,price:25320.80,priceSource:publicPrice('TechStore México','https://techstore.mx/producto/230485-pytes-v5battery-bateria-lifepo4-51-2-vcc-100-ah-5-12-kwh-6000'),url:sys(230485),sheet:'https://ftp3.syscom.mx/usuarios/ftp/2024/05/20/28c54/V5.pdf'},
  {name:'Pytes E-BOX LiFePO₄',model:'EBOX48100R',v:51.2,ah:100,current:50,parallel:null,price:null,url:sys(230476),sheet:'https://ftp3.syscom.mx/usuarios/ftp/2024/05/20/8b7ae/E-BOX%2048100R.pdf'}
];
export const scenes = {
 sun:['Día soleado',1,1], cloud:['Día nublado',.45,1], night:['Operación nocturna',0,1],
 backup:['Respaldo con baterías',0,1], high:['Consumo máximo',1,1.2], low:['Consumo reducido',1,.7]
};
export const modules = [
 ['control','Centro de control','activity'],['caso','Caso de estudio','box'],['inventario','Inventario eléctrico','list'],['analisis','Análisis energético','chart'],
 ['solar','Dimensionamiento solar','sun'],['circuito','Configuración eléctrica','zap'],['inversores','Inversores','cpu'],['baterias','Almacenamiento energético','battery'],
 ['catalogo','Catálogo comercial','grid'],['cotizacion','Cotización','receipt'],['finanzas','Análisis financiero','trend'],['reporte','Reporte técnico-comercial','file'],
 ['atlas','Atlas Eléctrico de México','map'],['metodo','Metodología y referencias','book']
];
export const fresh = () => ({
 inventory:[{name:'Luminarias LED',q:9,w:40,h:10,u:1,s:1},{name:'Aire acondicionado cassette',q:1,w:3500,h:10,u:1,s:1},
 {name:'Proyector',q:1,w:300,h:5,u:1,s:1},{name:'Laptops',q:30,w:65,h:5,u:1,s:1}],
 length:10,width:8,height:3,roof:65,startHour:7,daysM:22,daysY:264,genM:30,genY:365,hsp:5.5,pr:.8,occupancy:1.25,
 panel:0,inv:0,bat:0,ns:8,mp1:1,mp2:1,mp3:0,cold:0,hot:70,iscFactor:1.25,
 bn:3,autonomy:2,critical:2,dod:.8,eff:.9,backup:'critical',soc:80,
 scene:'sun',tariff:3,exportRate:0,comp:false,selfMode:'profile',selfPct:75,om:0,degrade:.5,
 pallet:false,structure:15000/1.16,protection:12000/1.16,labor:20000/1.16,shipping:0,margin:0,cont:0,validity:30,
 pvSpec:{},invSpec:{},batSpec:{}
});
