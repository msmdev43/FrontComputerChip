
import { categoryKey } from '../../utils/productUtils';

export const CATEGORIAS_META = {
  plataforma: {
    icono: 'cpu',
    descripcion: 'Elegí AMD o INTEL para definir la plataforma.'
  },
  motherboard: {
    icono: 'circuit-board',
    descripcion: 'La placa madre conecta todos los componentes.'
  },
  procesador: {
    icono: 'cpu',
    descripcion: 'El procesador es el componente central del rendimiento.'
  },
  cooler: {
    icono: 'fan',
    descripcion: 'La refrigeración mantiene el procesador a temperatura adecuada.'
  },
  ram: {
    icono: 'memory-stick',
    descripcion: 'La memoria RAM permite ejecutar programas y realizar múltiples tareas.'
  },
  almacenamiento: {
    icono: 'hard-drive',
    descripcion: 'Elegí el almacenamiento para tus archivos, programas y juegos.'
  },
  gpu: {
    icono: 'gpu',
    descripcion: 'La placa de video determina el rendimiento gráfico.'
  },
  fuente: {
    icono: 'plug-zap',
    descripcion: 'La fuente suministra energía a todos los componentes.'
  },
  gabinete: {
    icono: 'pc-case',
    descripcion: 'El gabinete aloja y protege los componentes.'
  },
  extras: {
    icono: 'monitor',
    descripcion: 'Monitores, teclados, mouse, auriculares y accesorios.'
  }
};

const familias = {
  gabinete: [
    'gabinete', 'gabinetes', 'gabinetes gamer',
    'gabinete gamer', 'chasis', 'case', 'cases'
  ],
  motherboard: [
    'motherboard', 'motherboards', 'mother', 'mothers',
    'placa madre', 'placas madre', 'placa base',
    'placa matriz', 'placas madres', 'motherboards amd',
    'motherboards intel', 'mothers amd', 'mothers intel'
  ],
  procesador: [
    'procesador', 'procesadores', 'cpu', 'cpus',
    'microprocesador', 'microprocesadores',
    'procesadores amd', 'procesadores intel'
  ],
  ram: [
    'ram', 'memoria ram', 'memorias ram',
    'memorias para pc', 'memoria para pc',
    'ram ddr4', 'ram ddr5', 'memorias ddr4', 'memorias ddr5'
  ],
  gpu: [
    'gpu', 'gpus', 'placa de video', 'placas de video',
    'placas de video dedicadas', 'tarjeta grafica',
    'placas graficas', 'placa grafica'
  ],
  fuente: [
    'fuente', 'fuentes', 'fuente de poder',
    'fuentes de poder', 'fuente de alimentacion',
    'fuentes de alimentacion', 'psu'
  ],
  almacenamiento: [
    'almacenamiento', 'discos', 'discos duros',
    'discos rigidos', 'discos solidos', 'discos ssd',
    'discos hdd', 'discos m.2', 'discos nvme',
    'ssd', 'hdd', 'nvme'
  ],
  cooler: [
    'cooler', 'coolers', 'refrigeracion',
    'refrigeracion liquida', 'coolers de cpu', 'disipadores'
  ],
  extras: [
    'extras', 'monitores', 'monitor',
    'teclados', 'teclado',
    'mouse', 'mouses', 'ratones',
    'auriculares', 'headsets',
    'placas de red', 'placa de red',
    'adaptadores de red', 'accesorios',
    'parlantes', 'webcam', 'webcams'
  ],
};

const familiaPorNombre = new Map(
  Object.entries(familias).flatMap(([familia, nombres]) =>
    nombres.map(nombre => [nombre, familia])
  )
);

export const getFamiliaArmado = nombre =>
  familiaPorNombre.get(categoryKey(nombre));

export const getCategoriaMeta = nombre =>
  CATEGORIAS_META[categoryKey(nombre)] ||
  CATEGORIAS_META[getFamiliaArmado(nombre)] ||
  { icono: 'package', descripcion: '' };